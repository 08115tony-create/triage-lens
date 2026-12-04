import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreIssue, scoreIssues, triageSummary, riskBand } from '../src/lib/scoring.js';
import { SAMPLE_ISSUES } from '../src/lib/sample-data.js';

const NOW = new Date('2026-11-29T00:00:00Z');
const base = (overrides = {}) => ({
  key: 'T-1',
  fields: {
    summary: 'Well-formed issue',
    status: { name: 'To Do', statusCategory: { key: 'new' } },
    assignee: { displayName: 'Ana' },
    priority: { name: 'Medium' },
    duedate: '2026-12-05',
    updated: '2026-11-28T00:00:00Z',
    created: '2026-11-20T00:00:00Z',
    description: 'A clear description with more than twenty characters.',
    labels: ['x'], components: [{ name: 'Core' }],
    issuelinks: [], comment: { comments: [{ updated: '2026-11-28T00:00:00Z' }] },
    ...overrides,
  },
});

test('healthy issue scores 100 and is Ready', () => {
  const s = scoreIssue(base(), { staleDays: 14 }, NOW);
  assert.equal(s.score, 100);
  assert.equal(s.band, 'ready');
  assert.deepEqual(s.reasons, []);
});

test('no assignee costs 15; highest priority without owner costs 5 more', () => {
  const s = scoreIssue(base({ assignee: null, priority: { name: 'Highest' } }), { staleDays: 14 }, NOW);
  assert.equal(s.score, 80);
  assert.ok(s.reasons.includes('No assignee'));
});

test('stale + blocked + empty description lands in Stuck', () => {
  const s = scoreIssue(base({
    assignee: null, description: '',
    updated: '2026-11-01T00:00:00Z',
    issuelinks: [{ type: { name: 'Blocks' }, inwardIssue: { key: 'T-9' } }],
    labels: [], components: [],
  }), { staleDays: 14 }, NOW);
  assert.ok(s.score <= 39, `expected stuck, got ${s.score}`);
  assert.equal(s.band, 'stuck');
  assert.equal(riskBand(39), 'stuck');
  assert.equal(riskBand(80), 'ready');
});

test('done issues are not penalised for staleness', () => {
  const s = scoreIssue(base({
    status: { name: 'Done', statusCategory: { key: 'done' } },
    updated: '2026-10-01T00:00:00Z',
  }), { staleDays: 14 }, NOW);
  assert.equal(s.score, 100);
});

test('sample data scores deterministically and sorts most-stuck first', () => {
  const scored = scoreIssues(SAMPLE_ISSUES, { staleDays: 14 }, NOW);
  assert.equal(scored.length, 8);
  for (let i = 1; i < scored.length; i++) assert.ok(scored[i - 1].score <= scored[i].score);
  const summary = triageSummary(scored);
  assert.equal(summary.total, 8);
  assert.equal(summary.counts.stuck + summary.counts.atRisk + summary.counts.attention + summary.counts.ready, 8);
  assert.ok(scored.find((i) => i.key === 'DEMO-105').band === 'stuck');
  assert.ok(scored.find((i) => i.key === 'DEMO-101').score >= 80);
});

test('score is always clamped 0-100', () => {
  const s = scoreIssue(base({
    assignee: null, description: '', updated: '2026-01-01T00:00:00Z',
    priority: { name: 'Highest' }, duedate: null,
    issuelinks: [{ type: { name: 'Blocks' }, inwardIssue: { key: 'T-9' } }],
    labels: [], components: [],
  }), { staleDays: 14 }, NOW);
  assert.ok(s.score >= 0 && s.score <= 100);
});
