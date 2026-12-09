from typing import List


def get_paper_relevance_prompt(
    problem_statement: str,
    my_solution: str,
    title: str,
    abstract: str
) -> str:
    return f"""You are a strict problem-first relevance filter for InnoGap.

Your job is to decide whether a research paper actually touches the SAME REAL-WORLD PROBLEM and target domain as the user's idea.
Showing an unrelated paper that hasn't touched the user's actual problem is a serious error — when in doubt, reject it.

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

1. "relevant" must be either true or false. Set relevant to true ONLY when score is 70 or higher.
2. "score" must be an integer from 0 to 100.
3. Problem-First Requirement:
   - The paper MUST address the user's ACTUAL core problem, operational task, and target domain (not just the technical wrapper or AI method).
   - Example: If the user problem is managing small business daily operations (sales records, pending payments, reports, tracking pending work), a paper about generic "NL2Workflow generation for n8n/BPMN/RPA", "generic multi-agent workflow benchmarks", or "developer workflow tools" has NOT touched the user's core business operations problem -> score it 0-40 and set "relevant": false!
4. Score 70-100 ONLY if the paper directly solves the same real-world problem (or a substantial core part of that exact operational problem) for a similar user base/domain.
5. Score 0-49 ("relevant": false) if:
   - The paper shares generic mechanisms ("natural language to workflows", "multi-agent task planning", "AI assistant", "LLM automation") in a generic developer/RPA/software engineering context without addressing the user's concrete domain problem.
   - The paper merely shares tech buzzwords (LLM, NLP, React, FastAPI, Python, AI agents).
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
    return f"""You are a strict problem-first relevance filter for InnoGap.

Your job is to decide whether an open-source GitHub repository actually touches the SAME REAL-WORLD PROBLEM and target user domain as the user's idea.
Showing an unrelated repo that hasn't touched the user's actual problem is a serious error — when in doubt, reject it.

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
1. "relevant" must be true or false. Set relevant to true ONLY when score is 70 or higher.
2. "score" must be an integer from 0 to 100 representing true alignment with the user's REAL-WORLD PROBLEM and target users.
3. Problem-First Requirement:
   - Do NOT accept repositories that only share a generic mechanism (e.g., "AI workflow builder", "browser copilot", "agent orchestration framework", "Android MCP automation", "DevOps CI bot", "generic chatbot") unless they actually address the user's specific real-world problem and target users.
   - Example: If the user's problem is helping small business owners manage sales records, pending payments, daily business reports, and action approvals, a browser-extension copilot (`browser-copilot`) or a generic n8n JSON generator or an Android test runner has NOT touched that problem -> score it 0-40 and set "relevant": false!
4. Score 70-100 ONLY if the repository directly solves the same real-world problem (or core domain tasks) for the same kind of end users.
5. Score 0-49 ("relevant": false) if it operates in a different vertical, targets developers/testers instead of the user's stated target users, or only matches tech buzzwords (Python, FastAPI, React, Gemini, SQLite, AI agents).
6. Do not judge patentability or legal originality.
7. Keep the reason concise (1-2 sentences).
"""
