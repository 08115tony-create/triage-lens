// Triage Lens — pure, deterministic issue-readiness scoring.
// No Atlassian / Forge imports here, so this file is unit-testable with plain Node.
// Scoring is deliberately transparent: every deduction is listed as a reason,
// so a team can see WHY an issue is stuck instead of trusting a black box.

export const RISK_BANDS = {
  ready: { min: 80, label: 'Ready', tone: 'success' },
  attention: { min: 60, label: 'Needs attention', tone: 'inprogress' },
  atRisk: { min: 40, label: 'At risk', tone: 'moved' },
  stuck: { min: 0, label: 'Stuck', tone: 'removed' },
};

export function riskBand(score) {
  if (score >= 80) return 'ready';
  if (score >= 60) return 'attention';
  if (score >= 40) return 'atRisk';
  return 'stuck';
}

export function riskLabel(score) {
  return RISK_BANDS[riskBand(score)].label;
}

export function daysSince(isoDate, now = new Date()) {
  if (!isoDate) return null;
  const ms = now.getTime() - new Date(isoDate).getTime();
  if (Number.isNaN(ms) || ms < 0) return 0;
  return Math.floor(ms / 86400000);
}

function textLength(value) {
  if (!value) return 0;
  if (typeof value === 'string') return value.trim().length;
  // Jira description is Atlassian Document Format (ADF): walk text nodes.
  let out = '';
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.text === 'string') out += node.text;
    if (Array.isArray(node.content)) node.content.forEach(walk);
  };
  walk(value);
  return out.trim().length;
}

function isBlocked(issue) {
  const links = issue?.fields?.issuelinks || [];
  return links.some((l) => l?.type?.name === 'Blocks' && l?.inwardIssue)
    || (issue?.fields?.labels || []).includes('blocked');
}

function lastCommentDays(issue, now) {
  const comments = issue?.fields?.comment?.comments || [];
  if (!comments.length) return null;
  const last = comments[comments.length - 1]?.updated || comments[comments.length - 1]?.created;
  return daysSince(last, now);
}

/**
 * Score one Jira issue (Jira REST `fields` shape) 0-100.
 * @param {object} issue - Jira issue with .key and .fields
 * @param {object} settings - { staleDays } (default 14)
 * @param {Date} now - injectable clock for tests
 */
export function scoreIssue(issue, settings = {}, now = new Date()) {
  const staleDays = settings.staleDays ?? 14;
  const f = issue?.fields || {};
  let score = 100;
  const reasons = [];
  const deduct = (points, reason) => { score -= points; reasons.push(reason); };

  const status = f.status?.name || 'Unknown';
  const statusCategory = f.status?.statusCategory?.key || '';
  const isDone = statusCategory === 'done' || status === 'Done';
  const updatedDays = daysSince(f.updated, now);

  if (!f.assignee) deduct(15, 'No assignee');
  if (f.priority?.name === 'Highest' && !f.assignee) deduct(5, 'Highest priority with no owner');
  if (textLength(f.description) < 20) deduct(10, 'Description missing or too short (< 20 chars)');
  if (!isDone && (f.priority?.name === 'Highest' || f.priority?.name === 'High') && !f.duedate) {
    deduct(10, 'High priority with no due date');
  }
  if (!isDone && updatedDays !== null && updatedDays > staleDays) {
    deduct(20, `No update in ${updatedDays} days (stale threshold ${staleDays}d)`);
  } else if (!isDone && updatedDays !== null && updatedDays > Math.floor(staleDays / 2)) {
    deduct(10, `No update in ${updatedDays} days`);
  }
  if (isBlocked(issue)) deduct(15, 'Blocked by another issue / labelled blocked');
  if (!isDone && status === 'In Progress') {
    const quiet = lastCommentDays(issue, now);
    if (quiet === null) deduct(5, 'In Progress with no comments yet');
    else if (quiet > staleDays) deduct(10, `In Progress but no comment in ${quiet} days`);
  }
  if (!isDone && !f.labels?.length && !f.components?.length) {
    deduct(5, 'No label or component — hard to route');
  }

  score = Math.max(0, Math.min(100, score));
  return {
    key: issue?.key || 'UNKNOWN',
    summary: f.summary || '(no summary)',
    status,
    statusCategory,
    assignee: f.assignee?.displayName || null,
    priority: f.priority?.name || 'None',
    updatedDays,
    score,
    band: riskBand(score),
    label: riskLabel(score),
    reasons,
  };
}

export function scoreIssues(issues, settings = {}, now = new Date()) {
  const scored = (issues || []).map((i) => scoreIssue(i, settings, now));
  scored.sort((a, b) => a.score - b.score); // most stuck first
  return scored;
}

export function triageSummary(scored) {
  const counts = { ready: 0, attention: 0, atRisk: 0, stuck: 0 };
  scored.forEach((s) => { counts[s.band] += 1; });
  const avg = scored.length
    ? Math.round(scored.reduce((a, s) => a + s.score, 0) / scored.length)
    : 0;
  return { total: scored.length, counts, averageScore: avg };
}

export function triageCommentBody(scoredIssue) {
  const lines = [
    `Triage Lens — readiness ${scoredIssue.score}/100 (${scoredIssue.label}).`,
    ...(scoredIssue.reasons.length ? scoredIssue.reasons.map((r) => `- ${r}`) : ['- No blockers detected.']),
    'Posted by Triage Lens (Codegeist 2026).',
  ];
  return lines.join('\n');
}
