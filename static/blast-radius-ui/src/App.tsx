import React, { useCallback, useEffect, useState } from 'react';
import { invoke, view } from '@forge/bridge';
import {
  getBlastRadiusData,
  resetDemoState,
  submitApprovalGate,
  toggleChecklistItem,
} from './api/forgeClient';
import { ApprovalGatePanel } from './components/ApprovalGatePanel';
import { BlastRadiusGraph } from './components/BlastRadiusGraph';
import { DoraArt19Panel } from './components/DoraArt19Panel';
import { DoraChecklist } from './components/DoraChecklist';
import type { AegisContractPayload, ApprovalDecision } from './types/contract';

const FALLBACK_ISSUE_KEY = 'AEGIS-1';

async function resolveActiveIssueKey(): Promise<string> {
  try {
    const context = await view.getContext();
    const issueKey = (context as { extension?: { issue?: { key?: string } } })?.extension?.issue
      ?.key;
    if (issueKey && typeof issueKey === 'string') {
      return issueKey.toUpperCase();
    }
  } catch {
    // Fallback when rendered outside Jira issue context
  }
  throw new Error('Open AegisGrid Resilience from a Jira issue to load incident telemetry.');
}

export function App() {
  const [activeIssueKey, setActiveIssueKey] = useState<string>(FALLBACK_ISSUE_KEY);
  const [data, setData] = useState<AegisContractPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [isSubmittingGate, setIsSubmittingGate] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [isLoadingScenario, setIsLoadingScenario] = useState<boolean>(false);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const detectedKey = await resolveActiveIssueKey();
      setActiveIssueKey(detectedKey);
      const payload = await getBlastRadiusData(detectedKey);
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blast radius data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const handleToggleChecklist = async (itemId: string, checked: boolean) => {
    if (!data) return;
    setBusyItemId(itemId);
    setError(null);
    try {
      const updated = await toggleChecklistItem({
        issueKey: data.incidentKey || activeIssueKey,
        itemId,
        checked,
      });
      setData(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update checklist item.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleSubmitApproval = async (decision: ApprovalDecision, rationale: string) => {
    if (!data) return;
    setIsSubmittingGate(true);
    setError(null);
    try {
      const updated = await submitApprovalGate({
        issueKey: data.incidentKey || activeIssueKey,
        decision,
        rationale,
      });
      setData(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit approval gate decision.');
    } finally {
      setIsSubmittingGate(false);
    }
  };

  const handleResetDemo = async () => {
    const targetKey = data?.incidentKey || activeIssueKey;
    setIsResetting(true);
    setError(null);
    try {
      const resetPayload = await resetDemoState({ issueKey: targetKey });
      setData(resetPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset demo state.');
    } finally {
      setIsResetting(false);
    }
  };

    const handleLoadReferenceScenario = async () => {
    const targetKey = data?.incidentKey || activeIssueKey;
    setIsLoadingScenario(true);
    setError(null);
    try {
      const scenarioPayload = (await invoke('loadReferenceScenario', {
        issueKey: targetKey,
      })) as AegisContractPayload;
      setData(scenarioPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load SEPA reference scenario.');
    } finally {
      setIsLoadingScenario(false);
    }
  };


  if (loading) {
    return <main className="app-shell">Loading Blast-Radius &amp; DORA telemetry...</main>;
  }

  if (error && !data) {
    return (
      <main className="app-shell">
        <div className="error-banner">{error}</div>
        <button type="button" onClick={() => void loadInitialData()}>
          Retry
        </button>
      </main>
    );
  }

  if (!data) {
    return <main className="app-shell">No incident payload available.</main>;
  }

  return (
    <main className="app-shell">
      <header className="incident-header">
        <div className="incident-title-group">
          <img
            src="./aegis-logo.svg"
            alt="AegisGrid Logo"
            width={34}
            height={34}
            style={{ borderRadius: '8px', flexShrink: 0 }}
          />
          <span className="incident-key">{data.incidentKey}</span>
          <h1>{data.incidentTitle}</h1>
          <span className="datasource-badge">{data.dataSource}</span>
        </div>

        <div className="header-controls">
          <div className="risk-score-box">
            <span className="risk-label">Overall Risk Score</span>
            <strong className="risk-value">{data.overallRiskScore}/100</strong>
          </div>

          <button
            type="button"
            className="btn-reset"
            disabled={isLoadingScenario || isResetting}
            onClick={() => void handleLoadReferenceScenario()}
          >
            {isLoadingScenario ? 'Loading...' : 'Load SEPA Reference Scenario'}
          </button>

          <button
            type="button"
            className="btn-reset"
            disabled={isResetting || isLoadingScenario}
            onClick={() => void handleResetDemo()}
          >
            {isResetting ? 'Resetting...' : 'Reset Demo'}
          </button>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <BlastRadiusGraph nodes={data.nodes} edges={data.edges} />

      <div className="two-col-grid">
        <DoraChecklist
          criteria={data.materialityCriteria}
          busyItemId={busyItemId}
          onToggle={handleToggleChecklist}
        />

        <ApprovalGatePanel
          gate={data.approvalGate}
          isSubmitting={isSubmittingGate}
          onSubmitDecision={handleSubmitApproval}
        />
      </div>

      <DoraArt19Panel data={data} />
    </main>
  );
}

export default App;
