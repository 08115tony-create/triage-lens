// Shared Jira access for resolvers and MCP tools.
// Uses the current JQL search endpoint (POST /rest/api/3/search/jql).
import api, { route } from '@forge/api';

const FIELDS = [
  'summary', 'status', 'assignee', 'priority', 'duedate', 'description',
  'issuelinks', 'comment', 'updated', 'created', 'labels', 'components',
].join(',');

export async function fetchProjectIssues(projectKey, maxResults = 50) {
  const jql = projectKey
    ? `project = ${projectKey} AND statusCategory != Done ORDER BY updated ASC`
    : 'statusCategory != Done ORDER BY updated ASC';
  const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ jql, maxResults, fields: FIELDS.split(',') }),
  });
  if (!res.ok) throw new Error(`Jira search failed: ${res.status}`);
  const data = await res.json();
  return data.issues || [];
}

export async function fetchIssue(issueKey) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${FIELDS}&expand=renderedFields`,
    { headers: { Accept: 'application/json' } },
  );
  if (!res.ok) throw new Error(`Jira issue ${issueKey} not found: ${res.status}`);
  return res.json();
}

export async function postIssueComment(issueKey, text) {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      body: {
        type: 'doc', version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      },
    }),
  });
  if (!res.ok) throw new Error(`Add comment failed: ${res.status}`);
  return res.json();
}
