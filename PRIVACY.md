# Privacy Policy — Triage Lens

Last updated: 2026-12-04

Triage Lens is a Jira app built on Atlassian Forge. It scores open Jira
issues 0–100 for readiness to ship and shows what is stuck and why.

## What data the app accesses

- **Jira issue data** (issue key, summary, status, priority, assignee display
  name, description length, labels/components, linked issues, and last-updated
  date) is read live from the Jira site where the app is installed, through
  the Jira REST API, only when a user opens the Triage Lens project page or
  issue panel. This data is used solely to compute the readiness score shown
  on screen. It is **not** copied to any server we operate, **not** sent to
  any third party, and **not** used for any other purpose.
- **App settings**: the stale-threshold preference (7 / 14 / 30 days) chosen
  by a site admin is stored in Atlassian Forge Storage, on Atlassian
  infrastructure, for that Jira site only. It contains no personal data.

## What the app does not do

- It does not store, copy, or retain any personal data on any system we
  operate. There is no external server, no database, and no analytics.
- It does not use any external AI service or API. Scores are computed
  deterministically in Forge from Jira fields.
- It does not use cookies, trackers, or advertising.
- It does not share any data with third parties.

## Contact

Questions about this policy: 08115tony@gmail.com
