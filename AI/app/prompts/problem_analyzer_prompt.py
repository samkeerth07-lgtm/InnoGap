def get_problem_analyzer_prompt(problem_statement: str, my_solution: str) -> str:
    return f"""You are analyzing an innovation idea for a system called InnoGap.

Your job is NOT to decide whether the idea is original or legally novel.

Your job is to distill the core REAL-WORLD PROBLEM, target users, and proposed solution — even if the user pasted a long or detailed specification — and create search queries anchored strictly in THAT SPECIFIC PROBLEM SPACE (not generic technical wrappers).

Problem Statement:
{problem_statement}

Proposed Solution:
{my_solution or "No proposed solution provided"}

Return ONLY a JSON object.

Do NOT include:
- markdown
- code fences
- explanations
- safety messages
- "User Safety"
- any text before or after the JSON

Use exactly this structure:

{{
  "problem": "",
  "proposedSolution": "",
  "domain": "",
  "targetUsers": "",
  "keyConcepts": [],
  "technologies": [],
  "actions": [],
  "githubQueries": [],
  "academicQueries": [],
  "searchQueries": []
}}

Rules:

1. Identify the actual core problem being solved (distill long PRDs into the specific real-world pain point, NOT just "building an AI assistant").
2. Summarize the proposed solution and primary mechanism.
3. Identify the specific domain (e.g., "Small Business Operations & Payment/Record Management", not just "AI" or "Workflow Automation").
4. Identify the primary target users or environment (e.g., "small business owners and freelancers", "clinicians", "civil engineers").
5. Extract important domain and problem concepts.
6. Identify technologies explicitly mentioned or strongly implied.
7. Identify concrete domain actions (e.g., sales record management, pending payment tracking, invoice summarization, human approval).
8. Generate 2 to 3 `githubQueries` anchored strictly in the SPECIFIC PROBLEM DOMAIN + USER CONTEXT (2 to 4 impactful keywords):
   - NEVER use overly generic queries like `"ai workflow automation"`, `"llm task automation"`, or `"natural language workflow"` by themselves — those retrieve unrelated browser copilots, IDE bots, or generic n8n builders.
   - Example: for an assistant that manages small business sales records, pending payments, and daily reports, generate queries like `"small business sales payment tracker"`, `"business bookkeeping invoice assistant"`, `"pending payment automation small business"`.
9. Generate 2 to 3 `academicQueries` for OpenAlex targeting the SPECIFIC PROBLEM + DOMAIN (2 to 5 terms, e.g., `"small business accounting payment automation"`, `"sme bookkeeping financial reporting assistant"`).
10. Set `searchQueries` to the best 3 combined queries from above.
11. Avoid filler phrases such as "how to", "system for", "project for", "build a", or "application that".
12. Ensure queries are meaningfully diverse rather than near-duplicates.
13. Do not make claims about originality.
"""
