from typing import List


def get_paper_relevance_prompt(
    problem_statement: str,
    my_solution: str,
    title: str,
    abstract: str
) -> str:
    return f"""You are a strict relevance filter for InnoGap.

Your job is to decide whether a research paper is genuinely related to the user's problem, target domain, and proposed solution.

USER PROBLEM:
{problem_statement}

USER PROPOSED SOLUTION:
{my_solution or "No proposed solution provided"}

RESEARCH PAPER TITLE:
{title}

RESEARCH PAPER ABSTRACT:
{abstract}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "relevant": true,
  "score": 0,
  "reason": ""
}}

Rules:

1. "relevant" must be either true or false. Set relevant to true ONLY when score is 60 or higher.
2. "score" must be an integer from 0 to 100.
3. Give highest weight to:
   - the real-world problem and target users/vertical
   - the core functional workflow and objective
   - meaningful overlap with the proposed solution
4. A paper MUST NOT pass just because it shares generic technologies (AI, LLM, NLP, ML, IoT, APIs, React, FastAPI) or generic mechanism words ("automation", "assistant", "workflow") in a completely unrelated domain.
5. Domain-mismatch penalty:
   - If the user targets a specific business or operational workflow (e.g., small business records/payments/approvals) and a paper only focuses on an unrelated vertical (e.g., Android UI testing, semiconductor routing, clinical radiology, robotics control, game agents), score it below 45 and set "relevant": false.
   - General-purpose NL-to-workflow / business process / enterprise automation papers ARE relevant (60-90) if they directly tackle turning natural language into multi-step operational workflows.
6. Do not judge patentability, ownership, or originality.
7. Do not invent information.
8. Keep the reason short and specific (1-2 sentences).
"""


def get_repository_relevance_prompt(
    problem_statement: str,
    my_solution: str,
    name: str,
    description: str,
    technologies: List[str],
    readme_excerpt: str
) -> str:
    tech_str = ", ".join(technologies) if technologies else "None"
    return f"""You are a strict relevance filter for InnoGap.

Your job is to decide whether an open-source GitHub repository is genuinely related to the user's problem, target domain, and proposed solution.

USER PROBLEM:
{problem_statement}

USER PROPOSED SOLUTION:
{my_solution or "No proposed solution provided"}

GITHUB REPOSITORY NAME:
{name}

GITHUB REPOSITORY DESCRIPTION:
{description or "No description provided"}

DETECTED TECHNOLOGIES:
{tech_str}

README EXCERPT:
{readme_excerpt}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "relevant": true,
  "score": 0,
  "reason": ""
}}

Rules:
1. "relevant" must be true or false. Set relevant to true ONLY when score is 60 or higher.
2. "score" must be an integer from 0 to 100 representing true functional and domain relevance.
3. Judge real problem + domain + user alignment, NOT superficial keyword overlap.
4. Give high relevance (score 75-100): Repository addresses the same core problem for similar users/domain or builds a directly comparable system/platform.
5. Give moderate relevance (score 60-74): Repository builds an adaptable general-purpose engine for the same core workflow (e.g., natural-language workflow orchestration or business task automation).
6. Give low relevance (score 0-49, relevant: false) if:
   - The repository targets a completely different vertical or environment (e.g., Android device testing / ADB, CI/CD DevOps runners, cybersecurity scanning, game bots, IDE coding assistants) even if it uses words like "workflow", "agent", "MCP", or "automation".
   - The repository merely shares tech stack buzzwords (Python, FastAPI, React, LLM, SQLite).
7. Do not judge patentability or legal originality.
8. Keep the reason concise (1-2 sentences).
"""
