import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Lozenge, SectionMessage, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const TONE = { ready: 'success', attention: 'inprogress', atRisk: 'moved', stuck: 'removed' };
const FILTERS = [
  { key: 'all', label: 'All issues' },
  { key: 'stuck', label: 'Stuck' },
  { key: 'atRisk', label: 'At risk' },
  { key: 'attention', label: 'Needs attention' },
  { key: 'ready', label: 'Ready' },
];

const App = () => {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all');
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState(null);

  const load = async (useDemo) => {
    setError(null);
    try {
      const result = await invoke('getTriage', { demo: useDemo });
      setData(result);
    } catch (e) {
      setError(String(e?.message || e));
    }
  };

  useEffect(() => { load(false); }, []);

  const cycleThreshold = async () => {
    const current = data?.settings?.staleDays || 14;
    const next = current === 14 ? 7 : current === 7 ? 30 : 14;
    const settings = await invoke('saveSettings', { staleDays: next });
    setData((d) => (d ? { ...d, settings } : d));
    await load(demo);
  };

  const toggleDemo = async () => {
    const next = !demo;
    setDemo(next);
    await load(next);
  };

  if (error) {
    return (
      <React.StrictMode>
        <SectionMessage title="Triage Lens could not load" appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      </React.StrictMode>
    );
  }
  if (!data) return <Text>Loading Triage Lens…</Text>;

  const issues = filter === 'all' ? data.issues : data.issues.filter((i) => i.band === filter);
  const s = data.summary;

  return (
    <React.StrictMode>
      <Heading size="large">Triage Lens — Issue Readiness</Heading>
      <Text>
        {`Project ${data.projectKey || ''} · ${s.total} open issues · average readiness ${s.averageScore}/100 · `}
        {`Ready ${s.counts.ready} · Needs attention ${s.counts.attention} · At risk ${s.counts.atRisk} · Stuck ${s.counts.stuck}`}
      </Text>
      {data.demoMode && (
        <SectionMessage title="Demo data" appearance="information">
          <Text>Live Jira data was unavailable or the project is empty, so this view shows realistic sample issues. Toggle Demo off to reload live data.</Text>
        </SectionMessage>
      )}
      <Button onClick={toggleDemo}>{demo ? 'Show live Jira data' : 'Show demo data'}</Button>
      <Button onClick={cycleThreshold}>{`Stale threshold: ${data.settings?.staleDays || 14} days (tap to change)`}</Button>
      <Button onClick={() => load(demo)}>Refresh</Button>
      <Text>Filter:</Text>
      {FILTERS.map((f) => (
        <Button key={f.key} onClick={() => setFilter(f.key)}>{`${f.label}${filter === f.key ? ' ✓' : ''}`}</Button>
      ))}
      {issues.length === 0 && <Text>No issues in this filter. Try “All issues”.</Text>}
      {issues.map((issue) => (
        <SectionMessage key={issue.key} title={`${issue.key} — ${issue.summary}`} appearance="information">
          <Lozenge appearance={TONE[issue.band]}>{`${issue.score}/100 · ${issue.label}`}</Lozenge>
          <Text>{`${issue.status} · ${issue.priority} · ${issue.assignee ? `Owner: ${issue.assignee}` : 'No owner'} · Updated ${issue.updatedDays ?? '?'}d ago`}</Text>
          {issue.reasons.map((r) => <Text key={r}>{`• ${r}`}</Text>)}
        </SectionMessage>
      ))}
      <Text>Scoring is transparent: every deduction is listed above. Nothing here calls an external AI — the score is computed in Forge from Jira fields.</Text>
    </React.StrictMode>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
