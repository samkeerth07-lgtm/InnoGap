import asyncio
from unittest.mock import AsyncMock, patch

from app.schemas.tools import ReadmeAnalyzerInput
from app.tools.readme_analyzer_tool import readme_analyzer_tool
from app.utils.cache import RedisCache


def test_redis_cache_build_key_deterministic():
    k1 = RedisCache.build_key("tool:readme", "hello world")
    k2 = RedisCache.build_key("tool:readme", "hello world")
    k3 = RedisCache.build_key("tool:readme", "different text")
    assert k1 == k2
    assert k1 != k3
    assert k1.startswith("innogap:tool:readme:")


def test_redis_cache_graceful_noop_when_unconfigured():
    async def _run():
        cache = RedisCache()
        with patch("app.utils.cache.settings.REDIS_URL", ""):
            assert cache.is_configured() is False
            assert await cache.get_json("any-key") is None
            assert await cache.set_json("any-key", {"a": 1}) is False
            assert await cache.ping() is False

    asyncio.run(_run())


def test_readme_analyzer_uses_cached_result_and_skips_llm():
    async def _run():
        cached_payload = {
            "problem": "Manual bookkeeping",
            "solution": "Automated SME accounting",
            "technologies": ["Python", "FastAPI"],
            "capabilities": ["Invoice tracking"],
            "whatItDoes": ["Tracks invoices automatically"],
        }

        with (
            patch("app.tools.readme_analyzer_tool.redis_cache.get_json", new_callable=AsyncMock) as mock_get,
            patch("app.tools.readme_analyzer_tool.llm_client.call_json", new_callable=AsyncMock) as mock_llm,
        ):
            mock_get.return_value = cached_payload
            result = await readme_analyzer_tool.run(
                ReadmeAnalyzerInput(readme="Sample README content")
            )
            assert result.problem == "Manual bookkeeping"
            assert result.technologies == ["Python", "FastAPI"]
            mock_llm.assert_not_called()

    asyncio.run(_run())
