import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Lozenge, SectionMessage, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const TONE = { ready: 'success', attention: 'inprogress', atRisk: 'moved', stuck: 'removed' };

const App = () => {
  const [issue, setIssue] = useState(null);
  const [posted, setPosted] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getIssueReadiness', {}).then(setIssue).catch((e) => setError(String(e?.message || e)));
  }, []);

  const postComment = async () => {
    if (!issue?.key) return;
    const result = await invoke('addTriageComment', { issueKey: issue.key });
    setPosted(result.ok ? `Posted triage summary to ${issue.key} (${result.score}/100 · ${result.label}).` : `Failed: ${result.error || 'unknown error'}`);
  };

  if (error) return <SectionMessage title="Triage Lens could not load" appearance="error"><Text>{error}</Text></SectionMessage>;
  if (!issue) return <Text>Loading Triage Lens…</Text>;

  return (
    <React.StrictMode>
      <Heading size="medium">{`${issue.key} — readiness ${issue.score}/100`}</Heading>
      <Lozenge appearance={TONE[issue.band]}>{issue.label}</Lozenge>
      <Text>{`${issue.status} · ${issue.priority} · ${issue.assignee ? `Owner: ${issue.assignee}` : 'No owner'}`}</Text>
      {issue.demoMode && <Text>Demo data — live Jira issue could not be read.</Text>}
      {issue.reasons.length === 0
        ? <Text>No blockers detected. This issue looks ready to ship.</Text>
        : issue.reasons.map((r) => <Text key={r}>{`• ${r}`}</Text>)}
      <Button onClick={postComment}>Post triage summary as a Jira comment</Button>
      {posted && <Text>{posted}</Text>}
    </React.StrictMode>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
