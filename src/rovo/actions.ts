import { getIncidentPayload } from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';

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
