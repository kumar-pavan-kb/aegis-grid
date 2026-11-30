import { getIncidentPayload, recordApprovalDecisionInKvs } from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';
import { postGovernanceAuditComment } from '../gates/jira-gate';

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
