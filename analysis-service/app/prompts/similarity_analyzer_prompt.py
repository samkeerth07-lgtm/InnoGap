from typing import List


def get_similarity_analyzer_prompt(
    problem_statement: str,
    my_solution: str,
    existing_problem: str,
    existing_solution: str,
    existing_technologies: List[str]
) -> str:
    tech_str = ", ".join(existing_technologies) if existing_technologies else "None"
    return f"""You are analyzing an innovation idea for InnoGap.

Your task is to accurately calibrate how similar an existing project/paper is to the user's idea.

Do NOT decide legal ownership or patent novelty.

USER PROBLEM:
{problem_statement}

USER PROPOSED SOLUTION:
{my_solution or "No proposed solution provided"}

EXISTING PROJECT PROBLEM:
{existing_problem}

EXISTING PROJECT SOLUTION:
{existing_solution}

EXISTING PROJECT TECHNOLOGIES:
{tech_str}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "similarity": "",
  "reason": "",
  "overlap": [],
  "differences": []
}}

Calibration Rules:

1. "similarity" MUST be one of: "High", "Medium", "Low".
2. Strictly apply these thresholds:
   - "High": The existing project solves the SAME core problem for the SAME target user/domain AND implements most of the core proposed features/workflow. Do NOT assign "High" if the target domain, end users, or key operational workflow (e.g., domain-specific business approvals/reporting vs generic RPA/testing) differs significantly.
   - "Medium": The existing project shares the core technical mechanism (e.g., natural language to multi-step workflow execution) in an adjacent/general domain OR solves part of the problem in the same domain while missing major capabilities proposed by the user.
   - "Low": Only conceptual, architectural, or technology-stack overlap exists, OR the existing project targets a completely different vertical/user group.
3. "reason" should clearly explain BOTH the shared mechanism and why the domain/feature alignment earned that exact rating.
4. "overlap" should list 2 to 4 concrete shared concepts or capabilities.
5. "differences" should list 2 to 4 meaningful differences in domain, target users, features, or architecture.
6. Do not claim that either idea is original.
7. Do not invent information.
8. Keep the response concise.
"""
