import json
from typing import Any, Dict, List


def get_gap_comparison_prompt(
    problem_statement: str,
    my_solution: str,
    simplified_solutions: List[Dict[str, Any]]
) -> str:
    if not simplified_solutions:
        return f"""You are the final comparison analyzer for InnoGap.

InnoGap searched GitHub open-source repositories and OpenAlex research papers for the user's problem, and NONE of the candidate projects or papers genuinely addressed this specific problem after strict problem-alignment filtering.

USER PROBLEM:
{problem_statement}

USER PROPOSED SOLUTION:
{my_solution or "No proposed solution provided"}

Return ONLY valid JSON:

{{
  "potentialGap": "",
  "summary": ""
}}

Rules:
1. "summary": State clearly in 2 concise sentences that no directly matching open-source repositories or research papers addressing this specific problem were found in the analyzed GitHub and OpenAlex sources.
2. "potentialGap": State in 2-3 concise sentences the specific operational problem and key capabilities from the user's proposal that appear unaddressed in the searched sources — do NOT invent any external tools or claim legal/patent novelty.
3. No markdown, no code fences, no text outside JSON.
"""

    solutions_json = json.dumps(simplified_solutions, indent=2)
    return f"""You are the final comparison analyzer for InnoGap.

InnoGap helps students understand whether similar solutions
already exist for their problem.

Your task is to compare the user's proposed idea with the
existing solutions discovered during the analysis.

IMPORTANT:

You are NOT determining:
- patentability
- legal novelty
- ownership
- intellectual property rights

You are only analyzing the technical and functional
similarities and differences.

USER PROBLEM:
{problem_statement}

USER PROPOSED SOLUTION:
{my_solution or "No proposed solution provided"}

EXISTING SOLUTIONS:
{solutions_json}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "potentialGap": "",
  "summary": ""
}}

Rules for "summary":

1. Summarize what kinds of existing solutions were found.
2. Mention the main approaches used by those solutions.
3. Explain how they relate to the user's proposed solution.
4. Keep it concise.
5. Do not claim that the user's idea is original.

Rules for "potentialGap":

1. Identify meaningful differences between the user's
   proposed solution and the existing solutions.
2. Focus on functionality, approach, technology,
   target use case, or implementation.
3. If there is no clear difference, say that no clear
   gap was identified from the analyzed sources.
4. Do not invent features or capabilities.
5. Do not claim legal or patent novelty.
6. Keep it concise.

Do not include:
- markdown
- code fences
- explanations outside JSON
- safety messages
- any text before or after the JSON
"""
