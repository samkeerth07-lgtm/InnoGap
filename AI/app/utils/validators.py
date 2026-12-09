from typing import Any, Dict


def validate_problem_analysis(analysis: Any) -> bool:
    """
    Validates that problem analysis contains expected structure:
    - searchQueries (non-empty list)
    - keyConcepts (list)
    - technologies (list)
    - actions (list)
    """
    if not analysis:
        return False

    if isinstance(analysis, dict):
        search_queries = analysis.get("searchQueries")
        github_queries = analysis.get("githubQueries")
        academic_queries = analysis.get("academicQueries")
        key_concepts = analysis.get("keyConcepts")
        technologies = analysis.get("technologies")
        actions = analysis.get("actions")
    else:
        search_queries = getattr(analysis, "searchQueries", None)
        github_queries = getattr(analysis, "githubQueries", None)
        academic_queries = getattr(analysis, "academicQueries", None)
        key_concepts = getattr(analysis, "keyConcepts", None)
        technologies = getattr(analysis, "technologies", None)
        actions = getattr(analysis, "actions", None)

    has_queries = (
        (isinstance(search_queries, list) and len(search_queries) > 0)
        or (isinstance(github_queries, list) and len(github_queries) > 0)
        or (isinstance(academic_queries, list) and len(academic_queries) > 0)
    )
    if not has_queries:
        return False

    if not isinstance(key_concepts, list):
        return False

    if not isinstance(technologies, list):
        return False

    if not isinstance(actions, list):
        return False

    return True
