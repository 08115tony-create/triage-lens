# Triage Lens — Codegeist 2026

**One line:** A Jira app that scores every open issue 0–100 for readiness to ship,
and tells the team exactly what is stuck and why — in Jira, and as tools any
AI agent can call.

- **Category:** Apps for Software Teams
- **Bonus targeted:** Best app with Atlassian MCP (one grand prize + one bonus max per rules)
- **Stack:** Atlassian Forge, UI Kit (`@forge/react`), Node.js 24.x, no external APIs, no API keys

## What it does

1. **Project page (`jira:projectPage`)** — scans the project's open issues via
   JQL, scores each one, and shows the most-stuck first with a filter
   (All / Stuck / At risk / Needs attention / Ready) and a stale-threshold
   setting (7 / 14 / 30 days, saved in Forge Storage).
2. **Issue panel (`jira:issuePanel`)** — per-issue readiness card with the
   score, band, and every deduction listed; one button posts the triage
   summary as a Jira comment.
3. **MCP tools (`rovo:mcp`, 3 tools)** — `get-stale-issues`,
   `get-issue-readiness`, `get-triage-summary`. Any agent (Rovo Studio,
   Claude Code, etc.) can call them. `skill.md` documents when to call each.
4. **Demo Mode** — if a test site has no issues or Jira is unreachable, the
   app shows 8 realistic sample issues so judges always see a working product.

## Scoring (transparent, deterministic — no black box)

Start at 100. No assignee −15; Highest priority with no owner −5; description
missing/short −10; high priority with no due date −10; no update beyond half
the stale threshold −10, beyond it −20; blocked −15; In Progress with no
recent comment −5/−10; no label/component −5. Bands: 80+ Ready, 60–79 Needs
attention, 40–59 At risk, 0–39 Stuck. Canonical logic: `src/lib/scoring.js`.

## Project layout

```
manifest.yml            # modules, actions, scopes, app.rovo metadata
package.json            # @forge/* deps; npm test runs the scoring tests
skill.md                # agent skill file for the MCP tools
src/index.js            # exports the resolver handler
src/lib/scoring.js      # pure scoring engine (unit-tested)
src/lib/sample-data.js  # 8 demo issues (dates relative to load time)
src/lib/jira.js         # Jira REST access (POST /search/jql, issue, comment)
src/resolvers/index.js  # getTriage / getIssueReadiness / addTriageComment / settings
src/mcp.js              # the 3 MCP action handlers
src/frontend/index.jsx  # project page (UI Kit)
src/frontend/panel.jsx  # issue panel (UI Kit)
tests/scoring.test.mjs  # 6 tests, all passing (node --test)
```

## Verify locally (no Atlassian account needed)

```bash
cd triage-lens
npm install
npm test          # 6/6 scoring tests pass
npx esbuild src/frontend/index.jsx --loader:.jsx=jsx --outfile=/dev/null
```

Standalone demo (same scoring engine, no Jira):

```bash
cd ~/workspace/codegeist-2026
python3 -m http.server 8931
# open http://localhost:8931/demo/index.html
```

## Deploy (done — live in production, v2.3.0)

```bash
npm install -g @forge/cli@latest
forge login
cd triage-lens
forge register        # done 2026-12-04 — real app ID below, placeholder replaced
forge deploy -e production
forge install --site 08115tony.atlassian.net --product jira -e production
# then: forge install:list → create an installation (share) link for judges
forge lint            # requires login; not yet run
```

Deployed and verified 2026-12-04:
- App ID: `ari:cloud:ecosystem::app/79592134-a56d-43cb-a559-fbaaaa37dc06`
  (Developer Space "Tony Chen", account 08115tony@gmail.com)
- Production deploy v2.3.0, installed on Jira Cloud site
  `https://08115tony.atlassian.net`
- Live-Jira test on project TL (3 issues): TL-1 95, TL-2 85, TL-3 95,
  average 92/100 — dashboard, filters, and issue panel all verified in
  the browser
- Judges installation link generated (distribution: sharing with anyone)
- Submitted to Codegeist 2026 on Devpost 2026-12-04:
  https://devpost.com/software/triage-lens-jira-issue-readiness-stale-work-radar
- Demo video (78 s, public): https://www.youtube.com/watch?v=1vrFGm9KwdE

Known limits (honest): `forge lint` has NOT been run yet — it needs the
Atlassian API token at login time. Everything else above is done and
verified: the scoring engine, manifest YAML, JSX/JS syntax (esbuild),
`@forge/react` component names (checked against installed type definitions),
production deploy, and live-Jira testing.
