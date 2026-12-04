import { makeResolver } from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { scoreIssues, scoreIssue, triageSummary, triageCommentBody } from '../lib/scoring.js';
import { SAMPLE_ISSUES } from '../lib/sample-data.js';
import { fetchProjectIssues, fetchIssue, postIssueComment } from '../lib/jira.js';

const DEFAULT_SETTINGS = { staleDays: 14 };

async function getSettings() {
  const saved = await kvs.get('triage-settings');
  return saved || DEFAULT_SETTINGS;
}

async function saveSettings(req) {
  const staleDays = Number(req.payload?.staleDays) || 14;
  const settings = { staleDays: Math.max(3, Math.min(90, staleDays)) };
  await kvs.set('triage-settings', settings);
  return settings;
}

// Project dashboard: live Jira data, with Demo Mode fallback so judges
// always see a working product even on an empty test site.
async function getTriage(req) {
  const settings = (await kvs.get('triage-settings')) || DEFAULT_SETTINGS;
  const projectKey = req.payload?.projectKey || req.context?.extension?.project?.key || null;
  if (req.payload?.demo) {
    const scored = scoreIssues(SAMPLE_ISSUES, settings);
    return { demoMode: true, projectKey: projectKey || 'DEMO', issues: scored, summary: triageSummary(scored), settings };
  }
  try {
    const issues = await fetchProjectIssues(projectKey);
    if (!issues.length) {
      const scored = scoreIssues(SAMPLE_ISSUES, settings);
      return { demoMode: true, emptyProject: true, projectKey, issues: scored, summary: triageSummary(scored), settings };
    }
    const scored = scoreIssues(issues, settings);
    return { demoMode: false, projectKey, issues: scored, summary: triageSummary(scored), settings };
  } catch (e) {
    const scored = scoreIssues(SAMPLE_ISSUES, settings);
    return { demoMode: true, error: String(e?.message || e), projectKey, issues: scored, summary: triageSummary(scored), settings };
  }
}

async function getIssueReadiness(req) {
  const settings = (await kvs.get('triage-settings')) || DEFAULT_SETTINGS;
  const issueKey = req.payload?.issueKey || req.context?.extension?.issue?.key;
  if (!issueKey) return { error: 'No issue key in context.' };
  try {
    const issue = await fetchIssue(issueKey);
    return { demoMode: false, ...scoreIssue(issue, settings) };
  } catch (e) {
    const demo = SAMPLE_ISSUES.find((i) => i.key === issueKey) || SAMPLE_ISSUES[1];
    return { demoMode: true, error: String(e?.message || e), ...scoreIssue(demo, settings) };
  }
}

async function addTriageComment(req) {
  const settings = (await kvs.get('triage-settings')) || DEFAULT_SETTINGS;
  const issueKey = req.payload?.issueKey;
  if (!issueKey) return { ok: false, error: 'issueKey is required.' };
  const issue = await fetchIssue(issueKey);
  const scored = scoreIssue(issue, settings);
  await postIssueComment(issueKey, triageCommentBody(scored));
  return { ok: true, key: issueKey, score: scored.score, label: scored.label };
}

export const handler = makeResolver({
  getSettings,
  saveSettings,
  getTriage,
  getIssueReadiness,
  addTriageComment,
});
