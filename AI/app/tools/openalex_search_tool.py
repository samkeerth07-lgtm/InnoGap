import asyncio
from itertools import zip_longest
from typing import Any, Dict, List
import httpx

from app.config import settings
from app.schemas.tools import (
    OpenAlexCandidateWork,
    OpenAlexSearchInput,
    OpenAlexSearchOutput,
)
from app.tools.base import AgentTool
from app.utils.cache import redis_cache
from app.utils.openalex_utils import (
    deduplicate_openalex_works,
    reconstruct_abstract_text,
)

OPENALEX_API_URL = "https://api.openalex.org/works"


async def _search_openalex_query(client: httpx.AsyncClient, query: str) -> List[Dict[str, Any]]:
    cache_key = redis_cache.build_key("oa:search", query.lower().strip())
    cached = await redis_cache.get_json(cache_key)
    if isinstance(cached, list):
        return cached

    try:
        params = {
            "search": query,
            "per-page": "5",
        }
        resp = await client.get(OPENALEX_API_URL, params=params, timeout=10.0)
        if resp.status_code != 200:
            return []
        data = resp.json()
        results = data.get("results", [])
        clean = results if isinstance(results, list) else []
        if clean:
            await redis_cache.set_json(cache_key, clean, ttl_seconds=settings.REDIS_CACHE_TTL_SECONDS)
        return clean
    except Exception:
        return []


async def _run_openalex_search(input_data: OpenAlexSearchInput) -> OpenAlexSearchOutput:
    clean_queries = [
        q.strip() for q in input_data.searchQueries if isinstance(q, str) and q.strip()
    ]
    if not clean_queries:
        return OpenAlexSearchOutput(works=[])

    headers = {
        "User-Agent": "InnoGap-AgenticAI/1.0 (mailto:info@innogap.org)",
        "Accept": "application/json",
    }

    async with httpx.AsyncClient(headers=headers) as client:
        search_results = await asyncio.gather(
            *[_search_openalex_query(client, q) for q in clean_queries]
        )
        # Round-robin interleave so top academic hits from each query are preserved
        interleaved_results = [
            item
            for group in zip_longest(*search_results)
            for item in group
            if item is not None
        ]
        unique_works = deduplicate_openalex_works(interleaved_results)

        candidate_works: List[OpenAlexCandidateWork] = []
        for work in unique_works:
            title = work.get("title") or "Untitled research paper"
            abstract_text = reconstruct_abstract_text(work.get("abstract_inverted_index"))
            if not abstract_text or len(abstract_text.strip()) < 40:
                continue

            raw_doi = work.get("doi") or ""
            clean_doi = str(raw_doi).replace("https://doi.org/", "").replace("http://doi.org/", "").strip()
            source_url = f"https://doi.org/{clean_doi}" if clean_doi else (work.get("id") or "")

            venue_obj = work.get("host_venue") or work.get("primary_location", {}).get("source") or {}
            venue_name = venue_obj.get("display_name", "") if isinstance(venue_obj, dict) else ""

            candidate_works.append(
                OpenAlexCandidateWork(
                    id=str(work.get("id") or title),
                    title=title,
                    doi=clean_doi,
                    abstract_text=abstract_text,
                    publication_year=work.get("publication_year"),
                    host_venue=venue_name,
                    type=work.get("type", ""),
                    source_url=source_url,
                    raw_data=work,
                )
            )
            if len(candidate_works) >= 8:
                break

        return OpenAlexSearchOutput(works=candidate_works)


openalex_search_tool = AgentTool(
    name="openalex_search_tool",
    description="Queries OpenAlex API for research papers matching queries, reconstructs abstracts from inverted indices, and deduplicates papers by ID, DOI, or title.",
    input_schema=OpenAlexSearchInput,
    output_schema=OpenAlexSearchOutput,
    func=_run_openalex_search,
)
