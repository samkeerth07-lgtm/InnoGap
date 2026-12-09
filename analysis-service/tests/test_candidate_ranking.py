import asyncio
from unittest.mock import AsyncMock, patch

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


def test_relevance_filter_enforces_score_threshold_70():
    async def _run():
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

    asyncio.run(_run())


def test_orchestrator_filters_before_deep_analysis_and_ranks_results():
    async def _run():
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
            assert "invoice-ai" not in names  # Low similarity should be excluded
            assert names == ["biz-flow"]

    asyncio.run(_run())
