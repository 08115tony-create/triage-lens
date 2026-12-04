# Triage Lens — agent skill

Use these tools when a user asks about Jira triage, what is stuck, whether
an issue is ready to ship, or what to discuss in standup. The tools are
exposed by the Triage Lens Forge app via its `rovo:mcp` module
(`triage-lens-mcp`). Scores are deterministic and explainable: every
deduction is listed as a reason. No external AI or API key is involved.

## Tools

### get-stale-issues
List the most stuck issues in a project.
- Inputs: `projectKey` (optional, e.g. `DEMO`), `staleDays` (optional, default 14), `maxResults` (optional, default 10, max 50).
- Use when: "what's stuck?", "what needs triage?", "what should we talk about in standup?"
- Returns: scored issues (0–100, band: Ready / Needs attention / At risk / Stuck) with reasons.

### get-issue-readiness
Score one issue.
- Inputs: `issueKey` (required, e.g. `DEMO-102`).
- Use when: "is DEMO-102 ready?", "what's wrong with this issue?", "is it blocked?"
- Returns: score, band, status, owner, priority, and the reasons for every deduction.

### get-triage-summary
Project health overview.
- Inputs: `projectKey` (optional).
- Use when: "how healthy is this project?", "give me a standup summary."
- Returns: total open issues, average score, counts by band, top 5 most stuck issues.

## How to present results

1. Lead with the score and band, then the top 2–3 reasons — never just the number.
2. If an issue is Stuck, name the single most fixable reason first (usually "no owner" or "blocked").
3. Do not invent Jira data. If a tool returns demo data, say so.
4. Never post a Jira comment on the user's behalf unless they explicitly ask; the in-app panel button does that.

## Scoring (so you can explain it)

Start at 100. Deduct: no assignee −15; Highest priority with no owner −5;
description missing/short −10; high priority with no due date −10;
no update beyond half the stale threshold −10, beyond the threshold −20;
blocked −15; In Progress with no recent comment −5/−10; no label/component −5.
Bands: 80+ Ready, 60–79 Needs attention, 40–59 At risk, 0–39 Stuck.
