// Rovo MCP tools — the same scoring engine, exposed to AI agents.
// Each handler receives { payload: { ...inputs } } from the MCP server.
// No external AI or API keys: tools read Jira and return scored, explainable data.
import { kvs } from '@forge/kvs';
import { scoreIssues, scoreIssue, triageSummary } from './lib/scoring.js';
import { SAMPLE_ISSUES } from './lib/sample-data.js';
import { fetchProjectIssues, fetchIssue } from './lib/jira.js';

async function settings() {
  return (await kvs.get('triage-settings')) || { staleDays: 14 };
}

export async function getStaleIssues(req) {
  const s = await settings();
  const staleDays = Number(req?.payload?.staleDays) || s.staleDays;
  const maxResults = Math.min(50, Number(req?.payload?.maxResults) || 10);
  const projectKey = req?.payload?.projectKey || null;
  let issues;
  try {
    issues = await fetchProjectIssues(projectKey, 50);
  } catch {
    issues = SAMPLE_ISSUES; // demo fallback if the agent has no live Jira access
  }
  const scored = scoreIssues(issues, { staleDays });
  const stale = scored.filter((i) => i.band === 'stuck' || i.band === 'atRisk').slice(0, maxResults);
  return { projectKey, staleDays, count: stale.length, issues: stale };
}

export async function getIssueReadiness(req) {
  const s = await settings();
  const issueKey = req?.payload?.issueKey;
  if (!issueKey) throw new Error('issueKey is required.');
  try {
    const issue = await fetchIssue(issueKey);
    return scoreIssue(issue, s);
  } catch {
    const demo = SAMPLE_ISSUES.find((i) => i.key === issueKey) || SAMPLE_ISSUES[1];
    return { ...scoreIssue(demo, s), demoMode: true };
  }
}

export async function getTriageSummary(req) {
  const s = await settings();
  const projectKey = req?.payload?.projectKey || null;
  let issues;
  try {
    issues = await fetchProjectIssues(projectKey, 50);
  } catch {
    issues = SAMPLE_ISSUES;
  }
  const scored = scoreIssues(issues, s);
  return { projectKey, ...triageSummary(scored), topStuck: scored.slice(0, 5) };
}
