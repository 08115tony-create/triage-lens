// Sample Jira issues for Demo Mode.
// Used when a judge's test site has no issues, or when the user toggles Demo.
// Dates are relative to load time so "stale" examples stay stale.
function daysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString();
}

export const SAMPLE_ISSUES = [
  {
    key: 'DEMO-101', fields: {
      summary: 'Checkout fails when cart has a discount code',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Mina Chen' }, priority: { name: 'Highest' },
      duedate: daysAgo(-3).slice(0, 10), updated: daysAgo(1), created: daysAgo(9),
      description: 'Repro steps: add item, apply SAVE10, submit. Payment service returns 500.',
      labels: ['checkout', 'payments'], components: [{ name: 'Checkout' }],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(1) }] },
    },
  },
  {
    key: 'DEMO-102', fields: {
      summary: 'Login page layout breaks on mobile',
      status: { name: 'To Do', statusCategory: { key: 'new' } },
      assignee: null, priority: { name: 'High' },
      duedate: null, updated: daysAgo(19), created: daysAgo(21),
      description: '',
      labels: [], components: [],
      issuelinks: [{ type: { name: 'Blocks' }, inwardIssue: { key: 'DEMO-105' } }],
      comment: { comments: [] },
    },
  },
  {
    key: 'DEMO-103', fields: {
      summary: 'Add export-to-CSV on the reports page',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Leo Wang' }, priority: { name: 'Medium' },
      duedate: null, updated: daysAgo(16), created: daysAgo(30),
      description: 'Users want CSV export for monthly reports.',
      labels: ['reports'], components: [],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(18) }] },
    },
  },
  {
    key: 'DEMO-104', fields: {
      summary: 'Update onboarding email copy',
      status: { name: 'To Do', statusCategory: { key: 'new' } },
      assignee: { displayName: 'Ana Liu' }, priority: { name: 'Low' },
      duedate: daysAgo(-7).slice(0, 10), updated: daysAgo(2), created: daysAgo(5),
      description: 'New copy is in the linked Confluence page. Keep it under 120 words.',
      labels: ['onboarding'], components: [{ name: 'Growth' }],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(2) }] },
    },
  },
  {
    key: 'DEMO-105', fields: {
      summary: 'Migrate auth tokens to the new provider',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: null, priority: { name: 'Highest' },
      duedate: null, updated: daysAgo(23), created: daysAgo(40),
      description: 'Short.',
      labels: ['blocked'], components: [],
      issuelinks: [], comment: { comments: [] },
    },
  },
  {
    key: 'DEMO-106', fields: {
      summary: 'Fix typo in footer',
      status: { name: 'Done', statusCategory: { key: 'done' } },
      assignee: { displayName: 'Mina Chen' }, priority: { name: 'Lowest' },
      duedate: null, updated: daysAgo(1), created: daysAgo(6),
      description: 'Footer says "Copright".',
      labels: [], components: [],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(1) }] },
    },
  },
  {
    key: 'DEMO-107', fields: {
      summary: 'API rate limit returns 429 without Retry-After header',
      status: { name: 'To Do', statusCategory: { key: 'new' } },
      assignee: { displayName: 'Ken Ho' }, priority: { name: 'High' },
      duedate: null, updated: daysAgo(8), created: daysAgo(12),
      description: 'Clients cannot back off correctly. Add Retry-After and document it.',
      labels: ['api'], components: [{ name: 'API' }],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(8) }] },
    },
  },
  {
    key: 'DEMO-108', fields: {
      summary: 'Dark mode contrast fails WCAG on settings page',
      status: { name: 'In Review', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Ana Liu' }, priority: { name: 'Medium' },
      duedate: daysAgo(-1).slice(0, 10), updated: daysAgo(3), created: daysAgo(15),
      description: 'Contrast ratio is 2.9:1 on muted text. Target 4.5:1.',
      labels: ['a11y'], components: [{ name: 'Design System' }],
      issuelinks: [], comment: { comments: [{ updated: daysAgo(3) }] },
    },
  },
];
