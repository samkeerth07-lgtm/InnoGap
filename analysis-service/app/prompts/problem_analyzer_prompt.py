def get_problem_analyzer_prompt(problem_statement: str, my_solution: str) -> str:
    return f"""You are analyzing an innovation idea for a system called InnoGap.

Your job is NOT to decide whether the idea is original or legally novel.

Your job is to distill the core problem, target users, and proposed mechanism — even if the user pasted a long or detailed specification — and create domain-anchored search queries that find truly comparable software repositories and academic papers.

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

1. Identify the actual core problem being solved (distill long PRDs into clear problem intent).
2. Summarize the proposed solution and primary mechanism.
3. Identify the specific domain (e.g., "Small Business Operations & Bookkeeping Automation", not just "AI" or "Software").
4. Identify the primary target users or environment (e.g., "small business owners and freelancers", "clinicians", "Android QA engineers").
5. Extract important domain and technical concepts.
6. Identify technologies explicitly mentioned or strongly implied.
7. Identify concrete actions such as invoice tracking, approval workflow, detection, scheduling, etc.
8. Generate 2 to 3 `githubQueries` optimized for GitHub repository search:
   - Each query MUST anchor the **mechanism + domain/user context** in 2 to 4 impactful terms so generic tools from unrelated domains (like Android testing or game bots) are avoided.
   - Example: for small-business workflow automation with approvals, prefer queries like `"business workflow automation agent"`, `"small business invoice assistant"`, `"llm task approval workflow"` rather than generic `"ai automation"` or `"workflow tool"`.
9. Generate 2 to 3 `academicQueries` optimized for OpenAlex research literature search (2 to 5 formal/conceptual terms pairing task + domain, e.g., `"natural language workflow generation business"`, `"human in the loop task automation llm"`).
10. Set `searchQueries` to the best 3 combined queries from above.
11. Avoid filler phrases such as "how to", "system for", "project for", "build a", or "application that".
12. Ensure queries are meaningfully diverse rather than near-duplicates.
13. Do not make claims about originality.
"""
