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
async def test_relevance_filter_enforces_score_threshold_60():
    with patch(
        "app.tools.relevance_filter_tool.llm_client.call_json",
        new_callable=AsyncMock,
    ) as mock_llm:
        mock_llm.return_value = RelevanceFilterOutput(
            relevant=True, score=55, reason="Weak generic mechanism overlap only"
        )
        res = await relevance_filter_tool.run(
            RelevanceFilterInput(
                problemStatement="Small business payment tracking",
                mySolution="AI business admin assistant",
                title="artemis",
                content="Android device testing via MCP",
                item_type="repository",
            )
        )
        assert res.relevant is False
        assert res.score == 55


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
        assert "biz-flow" in names
        assert result["evaluated_solutions"][0].name == "biz-flow"
