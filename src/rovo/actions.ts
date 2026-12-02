import { getIncidentPayload, recordApprovalDecisionInKvs } from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';
import { postGovernanceAuditComment } from '../gates/jira-gate';

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
const SEVENTY_TWO_HOURS_MS = 72 * 60 * 60 * 1000;

export async function handleRovoAction(payload: { issueKey?: string }) {
  const issueKey = (payload?.issueKey || 'AEGIS-1').toUpperCase();
  const stored = await getIncidentPayload(issueKey);
  const enriched = await enrichWithJiraIssueData(stored);

  const criticalOrHighNodes = enriched.nodes.filter(
    (n) => n.severity === 'CRITICAL' || n.severity === 'HIGH'
  );
  const breachedCriteria = enriched.materialityCriteria.filter((c) => c.checked);

  return {
    incidentKey: enriched.incidentKey,
    incidentTitle: enriched.incidentTitle,
    dataSource: enriched.dataSource,
    overallRiskScore: enriched.overallRiskScore,
    impactedServicesCount: criticalOrHighNodes.length,
    impactedServices: criticalOrHighNodes.map((n) => ({
      id: n.id,
      label: n.label,
      category: n.category,
      severity: n.severity,
      ownerTeam: n.ownerTeam,
      rtoMinutes: n.rtoMinutes,
    })),
    doraMateriality: {
      isMaterialIncident: enriched.approvalGate.isMaterialIncident,
      breachedCriteriaCount: breachedCriteria.length,
      criteria: enriched.materialityCriteria,
    },
    approvalGate: enriched.approvalGate,
  };
}

export async function handleRovoWriteAction(payload: {
  issueKey?: string;
  decision?: string;
  rationale?: string;
}) {
  const issueKey = (payload?.issueKey || 'AEGIS-1').toUpperCase();
  const decision =
    payload?.decision === 'CLEARED_NON_MATERIAL'
      ? 'CLEARED_NON_MATERIAL'
      : 'APPROVED_FOR_ESCALATION';
  const rationale =
    payload?.rationale?.trim() || 'Confirmed via AegisGrid Rovo Resilience Agent.';

  const updated = await recordApprovalDecisionInKvs(
    { issueKey, decision, rationale },
    'Operational Risk Officer (via Rovo)'
  );
  await postGovernanceAuditComment(updated);

  return {
    incidentKey: updated.incidentKey,
    approvalGate: updated.approvalGate,
    auditCommentPosted: true,
  };
}

export async function handleGenerateArt19Report(payload: { issueKey?: string }) {
  const issueKey = (payload?.issueKey || 'AEGIS-1').toUpperCase();
  const stored = await getIncidentPayload(issueKey);
  const enriched = await enrichWithJiraIssueData(stored);

  const baseTime = enriched.approvalGate.decidedAt
    ? new Date(enriched.approvalGate.decidedAt).getTime()
    : Date.now();
  const initialDeadlineIso = new Date(baseTime + FOUR_HOURS_MS).toISOString();
  const intermediateDeadlineIso = new Date(baseTime + SEVENTY_TWO_HOURS_MS).toISOString();

  const impactedNodes = enriched.nodes.filter(
    (n) => n.severity === 'CRITICAL' || n.severity === 'HIGH'
  );
  const metCriteria = enriched.materialityCriteria.filter((c) => c.checked);
  const rootCause = enriched.nodes.find((n) => n.isRootCause);

  const markdownReport = [
    `# EU DORA Article 19(4)(a) — Initial Major ICT-Related Incident Notification`,
    `- **Incident Reference:** ${enriched.incidentKey} — ${enriched.incidentTitle}`,
    `- **Classification Status:** ${enriched.approvalGate.status} (Material Incident: ${enriched.approvalGate.isMaterialIncident ? 'YES' : 'NO'})`,
    `- **Composite Operational Risk Score:** ${enriched.overallRiskScore}/100`,
    `- **Classification Timestamp (UTC):** ${enriched.approvalGate.decidedAt || new Date().toISOString()}`,
    `- **Art. 19(4)(a) Initial Notification Deadline (4h SLA):** ${initialDeadlineIso}`,
    `- **Art. 19(4)(b) Intermediate Report Deadline (72h SLA):** ${intermediateDeadlineIso}`,
    `- **Authorizing Risk Officer:** ${enriched.approvalGate.decidedBy || 'Pending'}`,
    ``,
    `## Affected Critical Functions`,
    `- **Root Cause:** ${rootCause ? `${rootCause.label} (${rootCause.ownerTeam})` : 'Under investigation'}`,
    ...impactedNodes.map(
      (n) => `- **${n.label}** [${n.category} | ${n.severity}] — Owner: ${n.ownerTeam} | RTO: ${n.rtoMinutes}m`
    ),
    ``,
    `## Article 18 Materiality Criteria Met (${metCriteria.length}/${enriched.materialityCriteria.length})`,
    ...metCriteria.map((c) => `- **[${c.code}] ${c.title}** (${c.thresholdValue}): ${c.description}`),
    ``,
    `## Risk Officer Governance Rationale`,
    `> ${enriched.approvalGate.rationale || 'No rationale recorded yet.'}`,
  ].join('\n');

  return {
    standard: 'Regulation (EU) 2022/2554 (DORA) Article 19',
    incidentKey: enriched.incidentKey,
    gateStatus: enriched.approvalGate.status,
    initialNotificationDeadlineUtc: initialDeadlineIso,
    intermediateReportDeadlineUtc: intermediateDeadlineIso,
    markdownReport,
  };
}
