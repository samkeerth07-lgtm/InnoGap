import asyncio
import hashlib
import json
import logging
from typing import Any, Optional
import weakref

try:
    import redis.asyncio as aioredis
except ImportError:
    aioredis = None

from app.config import settings

logger = logging.getLogger("innogap.cache")


class RedisCache:
    """
    Async Redis cache wrapper with soft fallback:
    If REDIS_URL is unset or Redis is unreachable, operations cleanly become no-ops
    so the analysis workflow continues uninterrupted.
    """

    def __init__(self):
        self._clients: weakref.WeakKeyDictionary = weakref.WeakKeyDictionary()
        self._warned_unreachable = False

    def is_configured(self) -> bool:
        return bool((settings.REDIS_URL or "").strip()) and aioredis is not None

    def _get_client(self):
        if not self.is_configured():
            return None

        try:
            loop = asyncio.get_running_loop()
        except RuntimeError:
            return None

        client = self._clients.get(loop)
        if client is None:
            client = aioredis.from_url(
                settings.REDIS_URL.strip(),
                decode_responses=True,
                socket_connect_timeout=2.0,
                socket_timeout=2.0,
            )
            self._clients[loop] = client
        return client

    @staticmethod
    def build_key(prefix: str, *parts: Any) -> str:
        raw = "|".join(str(p) for p in parts)
        digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]
        return f"innogap:{prefix}:{digest}"

    async def get_json(self, key: str) -> Optional[Any]:
        client = self._get_client()
        if client is None:
            return None

        try:
            raw = await client.get(key)
            if raw is None:
                return None
            return json.loads(raw)
        except Exception as exc:
            if not self._warned_unreachable:
                logger.warning("[Redis] Cache get failed (%s); continuing without cache.", exc)
                self._warned_unreachable = True
            return None

    async def set_json(self, key: str, value: Any, ttl_seconds: Optional[int] = None) -> bool:
        client = self._get_client()
        if client is None:
            return False

        ttl = ttl_seconds or settings.REDIS_CACHE_TTL_SECONDS
        try:
            payload = json.dumps(value)
            await client.set(key, payload, ex=ttl)
            self._warned_unreachable = False
            return True
        except Exception as exc:
            if not self._warned_unreachable:
                logger.warning("[Redis] Cache set failed (%s); continuing without cache.", exc)
                self._warned_unreachable = True
            return False

    async def ping(self) -> bool:
        client = self._get_client()
        if client is None:
            return False
        try:
            return bool(await client.ping())
        except Exception:
            return False

    async def close(self) -> None:
        for client in list(self._clients.values()):
            try:
                await client.aclose()
            except Exception:
                pass
        self._clients.clear()


redis_cache = RedisCache()
