import {
  getIncidentPayload,
  recordApprovalDecisionInKvs,
  saveIncidentPayload,
} from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';
import { postGovernanceAuditComment, resolveActorDisplayName } from '../gates/jira-gate';

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
const SEVENTY_TWO_HOURS_MS = 72 * 60 * 60 * 1000;
const ALLOWED_DECISIONS = ['APPROVED_FOR_ESCALATION', 'CLEARED_NON_MATERIAL'] as const;

function requireIssueKey(value?: string): string {
  const issueKey = value?.trim().toUpperCase();
  if (!issueKey || !/^[A-Z][A-Z0-9_]*-\d+$/.test(issueKey)) {
    throw new Error('A valid Jira issue key (e.g., DIR-1) is required.');
  }
  return issueKey;
}

export async function handleRovoAction(payload: { issueKey?: string }) {
  const issueKey = requireIssueKey(payload?.issueKey);
  const stored = await getIncidentPayload(issueKey);
  const enriched = await saveIncidentPayload(await enrichWithJiraIssueData(stored));

  const impactedNodes = enriched.nodes.filter(
    (n) => n.severity === 'CRITICAL' || n.severity === 'HIGH'
  );
  const breachedCriteria = enriched.materialityCriteria.filter((c) => c.checked);

  return {
    incidentKey: enriched.incidentKey,
    incidentTitle: enriched.incidentTitle,
    dataSource: enriched.dataSource,
    scenarioMode: enriched.scenarioMode || 'DYNAMIC',
    overallRiskScore: enriched.overallRiskScore,
    totalMonitoredServices: enriched.nodes.length,
    impactedServicesCount: impactedNodes.length,
    impactedServices: impactedNodes.map((n) => ({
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

export async function handleRovoWriteAction(
  payload: {
    issueKey?: string;
    decision?: string;
    rationale?: string;
  },
  context?: { accountId?: string }
) {
  const issueKey = requireIssueKey(payload?.issueKey);

  if (
    !payload?.decision ||
    !ALLOWED_DECISIONS.includes(payload.decision as (typeof ALLOWED_DECISIONS)[number])
  ) {
    throw new Error(
      'Invalid DORA gate decision. Must be APPROVED_FOR_ESCALATION or CLEARED_NON_MATERIAL.'
    );
  }

  const rationale = payload?.rationale?.trim();
  if (!rationale || rationale.length < 10) {
    throw new Error(
      'A substantive Operational Risk Officer rationale (at least 10 characters) is required.'
    );
  }

  const actor = await resolveActorDisplayName(context?.accountId, true);

  const updated = await recordApprovalDecisionInKvs(
    {
      issueKey,
      decision: payload.decision as (typeof ALLOWED_DECISIONS)[number],
      rationale,
    },
    actor
  );
  const auditCommentPosted = await postGovernanceAuditComment(updated);

  return {
    incidentKey: updated.incidentKey,
    approvalGate: updated.approvalGate,
    auditCommentPosted,
  };
}

export async function handleGenerateArt19Report(payload: { issueKey?: string }) {
  const issueKey = requireIssueKey(payload?.issueKey);
  const stored = await getIncidentPayload(issueKey);
  const enriched = await saveIncidentPayload(await enrichWithJiraIssueData(stored));

  const classifiedAt = enriched.approvalGate.decidedAt || null;
  const initialDeadlineIso = classifiedAt
    ? new Date(new Date(classifiedAt).getTime() + FOUR_HOURS_MS).toISOString()
    : 'Pending Risk Officer classification';
  const intermediateDeadlineIso = classifiedAt
    ? new Date(new Date(classifiedAt).getTime() + SEVENTY_TWO_HOURS_MS).toISOString()
    : 'Pending initial notification submission (72h SLA)';

  const docStatus =
    enriched.approvalGate.status === 'APPROVED_FOR_ESCALATION'
      ? 'APPROVED'
      : enriched.approvalGate.status === 'CLEARED_NON_MATERIAL'
        ? 'CLEARED'
        : 'DRAFT';

  const impactedNodes = enriched.nodes.filter(
    (n) => n.severity === 'CRITICAL' || n.severity === 'HIGH'
  );
  const metCriteria = enriched.materialityCriteria.filter((c) => c.checked);
  const rootCause = enriched.nodes.find((n) => n.isRootCause);

  const markdownReport = [
    `# ${docStatus} — EU DORA Article 19(4)(a) Initial Major ICT-Related Incident Notification`,
    `- **Incident Reference:** ${enriched.incidentKey} — ${enriched.incidentTitle}`,
    `- **Classification Status:** ${enriched.approvalGate.status} (Material Incident: ${enriched.approvalGate.isMaterialIncident ? 'YES' : 'NO'})`,
    `- **Composite Operational Risk Score:** ${enriched.overallRiskScore}/100`,
    `- **Classification Timestamp (UTC):** ${classifiedAt || 'Pending Risk Officer approval'}`,
    `- **Art. 19(4)(a) Initial Notification Target (4h from classification):** ${initialDeadlineIso}`,
    `- **Art. 19(4)(b) Intermediate Report Target (72h from initial notification):** ${intermediateDeadlineIso}`,
    `- **Authorizing Risk Officer:** ${enriched.approvalGate.decidedBy || 'Pending'}`,
    ``,
    `## Affected Critical Functions`,
    `- **Root Cause:** ${rootCause ? `${rootCause.label} (${rootCause.ownerTeam})` : 'Under investigation'}`,
    ...(impactedNodes.length > 0
      ? impactedNodes.map(
          (n) =>
            `- **${n.label}** [${n.category} | ${n.severity}] — Owner: ${n.ownerTeam} | RTO: ${n.rtoMinutes}m`
        )
      : ['- No Critical or High severity banking services impacted.']),
    ``,
    `## Article 18 Materiality Criteria Met (${metCriteria.length}/${enriched.materialityCriteria.length})`,
    ...(metCriteria.length > 0
      ? metCriteria.map(
          (c) => `- **[${c.code}] ${c.title}** (${c.thresholdValue}): ${c.description}`
        )
      : ['- No DORA Article 18 materiality thresholds breached.']),
    ``,
    `## Risk Officer Governance Rationale`,
    `> ${enriched.approvalGate.rationale || 'No rationale recorded yet.'}`,
  ].join('\n');

  return {
    status: docStatus,
    standard: 'Regulation (EU) 2022/2554 (DORA) Article 19',
    incidentKey: enriched.incidentKey,
    gateStatus: enriched.approvalGate.status,
    initialNotificationDeadlineUtc: initialDeadlineIso,
    intermediateReportDeadlineUtc: intermediateDeadlineIso,
    markdownReport,
  };
}
