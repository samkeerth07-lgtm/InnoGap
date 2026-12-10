from unittest.mock import AsyncMock, patch
import pytest

from app.agents.orchestrator import orchestrator_agent
from app.schemas.solutions import SimilarityInfo, UnifiedSolution
from app.schemas.tools import (
    GitHubCandidateRepo,
    ProblemAnalyzerOutput,
    RelevanceFilterInput,
    RelevanceFilterOutput,
)
from app.tools.relevance_filter_tool import relevance_filter_tool
from app.utils.validators import validate_problem_analysis


def test_validator_accepts_split_queries():
    analysis = ProblemAnalyzerOutput(
        problem="Small business workflow automation",
        proposedSolution="NL task planner with human approval",
        domain="Business Operations",
        keyConcepts=["workflow", "approval"],
        technologies=["FastAPI", "React"],
        actions=["automate", "approve"],
        githubQueries=["business workflow automation agent"],
        academicQueries=["natural language workflow generation"],
        searchQueries=[],
    )
    assert validate_problem_analysis(analysis) is True


@pytest.mark.asyncio
async def test_relevance_filter_enforces_score_threshold_70():
    with patch(
        "app.tools.relevance_filter_tool.llm_client.call_json",
        new_callable=AsyncMock,
    ) as mock_llm:
        mock_llm.return_value = RelevanceFilterOutput(
            relevant=True, score=65, reason="Generic workflow mechanism overlap only"
        )
        res = await relevance_filter_tool.run(
            RelevanceFilterInput(
                problemStatement="Small business payment tracking",
                mySolution="AI business admin assistant",
                title="browser-copilot",
                content="Browser extension workflow automation",
                item_type="repository",
            )
        )
        assert res.relevant is False
        assert res.score == 65


@pytest.mark.asyncio
async def test_orchestrator_filters_before_deep_analysis_and_ranks_results():
    # Candidate 0 and 1 are off-domain (score 30), Candidate 2 and 3 are on-domain (score 88, 72)
    repos = [
        GitHubCandidateRepo(id=1, name="artemis", full_name="x/artemis", html_url="https://github.com/x/artemis", readme="Android MCP test runner"),
        GitHubCandidateRepo(id=2, name="game-bot", full_name="x/game-bot", html_url="https://github.com/x/game-bot", readme="Game macro bot"),
        GitHubCandidateRepo(id=3, name="biz-flow", full_name="x/biz-flow", html_url="https://github.com/x/biz-flow", readme="Small business automation agent"),
        GitHubCandidateRepo(id=4, name="invoice-ai", full_name="x/invoice-ai", html_url="https://github.com/x/invoice-ai", readme="Invoice & approval assistant"),
    ]

    async def fake_check_repo(repo, state):
        scores = {"artemis": None, "game-bot": None, "biz-flow": (repo, 88), "invoice-ai": (repo, 72)}
        return scores[repo.name]

    async def fake_deep_repo(repo, state, rel_score=0):
        sim_level = "Medium" if repo.name == "biz-flow" else "Low"
        return (
            UnifiedSolution(
                id=f"github-{repo.id}",
                name=repo.name,
                type="Open Source Project",
                description=repo.readme,
                sourceUrl=repo.html_url,
                similarity=SimilarityInfo(similarity=sim_level, reason="Test reason"),
            ),
            rel_score,
        )

    state = {
        "problem_statement": "Small business daily workflow automation",
        "my_solution": "NL task planner with human approval",
        "github_repos": repos,
        "openalex_works": [],
        "trace": [],
    }

    with (
        patch.object(orchestrator_agent, "_check_repo_relevance", side_effect=fake_check_repo),
        patch.object(orchestrator_agent, "_deep_evaluate_repo", side_effect=fake_deep_repo),
    ):
        result = await orchestrator_agent._step_evaluate_candidates(state)
        names = [s.name for s in result["evaluated_solutions"]]
        assert "artemis" not in names
        assert "game-bot" not in names
        assert "invoice-ai" not in names
        assert names == ["biz-flow"]


@pytest.mark.asyncio
async def test_orchestrator_deep_analyzes_bounded_top_matches():
    repos = [
        GitHubCandidateRepo(
            id=index,
            name=f"repo-{index}",
            full_name=f"org/repo-{index}",
            html_url=f"https://github.com/org/repo-{index}",
            readme=f"Relevant project {index}",
        )
        for index in range(3)
    ]

    async def fake_check_repo(repo, state):
        return repo, 90 - repo.id

    async def fake_deep_repo(repo, state, rel_score=0):
        return (
            UnifiedSolution(
                id=f"github-{repo.id}",
                name=repo.name,
                type="Open Source Project",
                description=repo.readme,
                sourceUrl=repo.html_url,
                similarity=SimilarityInfo(similarity="Medium", reason="Relevant match"),
            ),
            rel_score,
        )

    state = {
        "problem_statement": "Small business workflow automation",
        "my_solution": "Approval assistant",
        "github_repos": repos,
        "openalex_works": [],
        "trace": [],
    }

    with (
        patch.object(orchestrator_agent, "_check_repo_relevance", side_effect=fake_check_repo),
        patch.object(
            orchestrator_agent,
            "_deep_evaluate_repo",
            side_effect=fake_deep_repo,
        ) as deep_repo,
    ):
        result = await orchestrator_agent._step_evaluate_candidates(state)

    assert deep_repo.await_count == 3
    assert [solution.name for solution in result["evaluated_solutions"]] == [
        "repo-0",
        "repo-1",
        "repo-2",
    ]


@pytest.mark.asyncio
async def test_orchestrator_retains_low_similarity_fallback_when_no_high_or_medium():
    repos = [
        GitHubCandidateRepo(
            id=index,
            name=f"repo-{index}",
            full_name=f"org/repo-{index}",
            html_url=f"https://github.com/org/repo-{index}",
            readme=f"Domain-aligned project {index}",
        )
        for index in range(3)
    ]

    async def fake_check_repo(repo, state):
        return repo, 85 - repo.id

    async def fake_deep_repo(repo, state, rel_score=0):
        return (
            UnifiedSolution(
                id=f"github-{repo.id}",
                name=repo.name,
                type="Open Source Project",
                description=repo.readme,
                sourceUrl=repo.html_url,
                similarity=SimilarityInfo(similarity="Low", reason="Related domain match"),
            ),
            rel_score,
        )

    state = {
        "problem_statement": "Small business workflow automation",
        "my_solution": "Approval assistant",
        "github_repos": repos,
        "openalex_works": [],
        "trace": [],
    }

    with (
        patch.object(orchestrator_agent, "_check_repo_relevance", side_effect=fake_check_repo),
        patch.object(orchestrator_agent, "_deep_evaluate_repo", side_effect=fake_deep_repo),
    ):
        result = await orchestrator_agent._step_evaluate_candidates(state)

    assert [solution.name for solution in result["evaluated_solutions"]] == [
        "repo-0",
        "repo-1",
    ]


def test_compact_core_query_shortens_verbose_queries():
    from app.tools.github_search_tool import _compact_core_query

    assert _compact_core_query("small business accounting") == ""
    assert _compact_core_query("pending payment tracking workflow engine") == "pending payment tracking"
    assert _compact_core_query("small business sales payment automation") == "small business sales"
