import React, { useEffect, useMemo, useState } from 'react';
import type { AegisContractPayload } from '../types/contract';

interface DoraArt19PanelProps {
  data: AegisContractPayload;
}

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
const SEVENTY_TWO_HOURS_MS = 72 * 60 * 60 * 1000;

function formatCountdown(msRemaining: number): string {
  const isOverdue = msRemaining <= 0;
  const abs = Math.abs(msRemaining);
  const hours = Math.floor(abs / 3_600_000);
  const minutes = Math.floor((abs % 3_600_000) / 60_000);
  const seconds = Math.floor((abs % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${isOverdue ? 'OVERDUE +' : ''}${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export function DoraArt19Panel({ data }: DoraArt19PanelProps) {
  const [now, setNow] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);

  const isEscalated = data.approvalGate.status === 'APPROVED_FOR_ESCALATION';

  useEffect(() => {
    if (!isEscalated) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isEscalated]);

  const { initialDeadlineIso, intermediateDeadlineIso, msRemaining, isUrgent } = useMemo(() => {
    const baseTime = data.approvalGate.decidedAt ? new Date(data.approvalGate.decidedAt).getTime() : null;
    if (!baseTime) {
      return {
        initialDeadlineIso: 'Pending Risk Officer classification',
        intermediateDeadlineIso: 'Pending initial notification submission (72h SLA)',
        msRemaining: FOUR_HOURS_MS,
        isUrgent: false,
      };
    }
    const initialDeadline = baseTime + FOUR_HOURS_MS;
    const intermediateDeadline = baseTime + SEVENTY_TWO_HOURS_MS;
    const remaining = initialDeadline - now;
    return {
      initialDeadlineIso: new Date(initialDeadline).toISOString(),
      intermediateDeadlineIso: new Date(intermediateDeadline).toISOString(),
      msRemaining: remaining,
      isUrgent: remaining < 60 * 60 * 1000,
    };
  }, [data.approvalGate.decidedAt, now]);

  const markdownReport = useMemo(() => {
    const impactedNodes = data.nodes.filter((n) => n.severity === 'CRITICAL' || n.severity === 'HIGH');
    const metCriteria = data.materialityCriteria.filter((c) => c.checked);
    const rootCause = data.nodes.find((n) => n.isRootCause);

    return [
      `# DRAFT — EU DORA Article 19(4)(a) Initial Major ICT-Related Incident Notification`,
      ``,
      `- **Incident Reference:** ${data.incidentKey} — ${data.incidentTitle}`,
      `- **Classification Status:** ${data.approvalGate.status} (Material Incident: ${data.approvalGate.isMaterialIncident ? 'YES' : 'NO'})`,
      `- **Composite Operational Risk Score:** ${data.overallRiskScore}/100`,
      `- **Classification Timestamp (UTC):** ${data.approvalGate.decidedAt || new Date().toISOString()}`,
      `- **Art. 19(4)(a) Initial Notification Deadline (4h SLA):** ${initialDeadlineIso}`,
      `- **Art. 19(4)(b) Intermediate Report Deadline (72h SLA):** ${intermediateDeadlineIso}`,
      `- **Authorizing Risk Officer ID:** ${data.approvalGate.decidedBy || 'Pending'}`,
      ``,
      `## 1. Root Cause & Affected Critical Functions`,
      `- **Primary Root Cause Node:** ${rootCause ? `${rootCause.label} (${rootCause.ownerTeam})` : 'Under investigation'}`,
      ...impactedNodes.map(
        (n) =>
          `- **${n.label}** [${n.category} | Severity: ${n.severity}] — Owner: ${n.ownerTeam} | RTO: ${n.rtoMinutes}m`
      ),
      ``,
      `## 2. EU DORA Article 18 Materiality Thresholds Met (${metCriteria.length}/${data.materialityCriteria.length})`,
      ...(metCriteria.length > 0
        ? metCriteria.map(
            (c) => `- **[${c.articleRef}] ${c.label}** (${c.thresholdText}): Observed ${c.observedValue}`
          )
        : ['- No Article 18 criteria checked yet.']),
      ``,
      `## 3. Operational Risk Officer Governance Rationale`,
      `> ${data.approvalGate.rationale || 'No rationale recorded yet.'}`,
      ``,
      `---`,
      `*Generated automatically by AegisGrid Operational Resilience Copilot on Atlassian Forge.*`,
    ].join('\n');
  }, [data, initialDeadlineIso, intermediateDeadlineIso]);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownReport);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setExpanded(true);
    }
  };

  const handleDownload = (format: 'md' | 'json') => {
    const content =
      format === 'md'
        ? markdownReport
        : JSON.stringify(
            {
              standard: 'Regulation (EU) 2022/2554 (DORA) Article 19',
              notificationStage: 'INITIAL_NOTIFICATION_4H',
              incidentKey: data.incidentKey,
              incidentTitle: data.incidentTitle,
              overallRiskScore: data.overallRiskScore,
              classifiedAtUtc: data.approvalGate.decidedAt || null,
              initialNotificationDeadlineUtc: initialDeadlineIso,
              intermediateReportDeadlineUtc: intermediateDeadlineIso,
              approvalGate: data.approvalGate,
              impactedNodes: data.nodes.filter((n) => n.severity === 'CRITICAL' || n.severity === 'HIGH'),
              metMaterialityCriteria: data.materialityCriteria.filter((c) => c.checked),
            },
            null,
            2
          );

    const blob = new Blob([content], {
      type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.incidentKey}-DORA-Art19-Initial-Notification.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      style={{
        marginTop: '16px',
        padding: '16px',
        borderRadius: '8px',
        border: isEscalated ? '1px solid #de350b' : '1px solid #dfe1e6',
        backgroundColor: isEscalated ? '#ffebe6' : '#f4f5f7',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#42526e' }}>
            EU DORA Article 19 Regulatory Reporting &amp; SLA Timer
          </div>
          {isEscalated ? (
            <div style={{ marginTop: '4px', fontSize: '15px', fontWeight: 700, color: isUrgent ? '#bf2600' : '#172b4d' }}>
              4-Hour Initial Notification SLA Remaining:{' '}
              <span style={{ fontFamily: 'monospace', fontSize: '16px' }}>
                {formatCountdown(msRemaining)}
              </span>
            </div>
          ) : (
            <div style={{ marginTop: '4px', fontSize: '13px', color: '#5e6c84' }}>
              Timer armed — starts automatically once Operational Risk Officer approves major incident escalation.
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #0052cc',
              backgroundColor: '#0052cc',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {copied ? 'Copied Filing!' : 'Copy Art. 19 Filing'}
          </button>

          <button
            type="button"
            onClick={() => handleDownload('md')}
            style={{
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid #dfe1e6',
              backgroundColor: '#ffffff',
              color: '#172b4d',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Export .MD
          </button>

          <button
            type="button"
            onClick={() => handleDownload('json')}
            style={{
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid #dfe1e6',
              backgroundColor: '#ffffff',
              color: '#172b4d',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Export .JSON
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            style={{
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid #dfe1e6',
              backgroundColor: '#ffffff',
              color: '#42526e',
              cursor: 'pointer',
            }}
          >
            {expanded ? 'Hide Draft' : 'Preview Draft'}
          </button>
        </div>
      </div>

      {isEscalated && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#42526e' }}>
          <strong>Initial Notification Deadline (4h):</strong> {initialDeadlineIso} &nbsp;|&nbsp;{' '}
          <strong>Intermediate Report Deadline (72h):</strong> {intermediateDeadlineIso}
        </div>
      )}

      {expanded && (
        <pre
          style={{
            marginTop: '12px',
            padding: '12px',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            border: '1px solid #dfe1e6',
            fontSize: '12px',
            whiteSpace: 'pre-wrap',
            maxHeight: '260px',
            overflowY: 'auto',
          }}
        >
          {markdownReport}
        </pre>
      )}
    </section>
  );
}

