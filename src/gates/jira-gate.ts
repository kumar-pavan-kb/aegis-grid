import api, { route } from '@forge/api';
import { AegisContractPayload } from '../types/contract';

async function addJiraComment(issueKey: string, text: string): Promise<boolean> {
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: {
        type: 'doc',
        version: 1,
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text }],
          },
        ],
      },
    }),
  });

  if (!res.ok) {
    console.warn(`Jira comment POST failed for ${issueKey}: HTTP ${res.status}`);
    return false;
  }
  return true;
}

export async function postGovernanceAuditComment(payload: AegisContractPayload): Promise<boolean> {
  const { approvalGate, incidentKey, overallRiskScore } = payload;
  const auditText =
    `[AegisGrid DORA Governance Gate] Decision: ${approvalGate.status} | ` +
    `Risk Score: ${overallRiskScore}/100 | Material Incident: ${approvalGate.isMaterialIncident ? 'YES' : 'NO'} | ` +
    `Decided By: ${approvalGate.decidedBy || 'System'} | Rationale: ${approvalGate.rationale || 'N/A'}`;

  try {
    return await addJiraComment(incidentKey, auditText);
  } catch (err) {
    console.warn('Failed to post governance audit comment:', err);
    return false;
  }
}

export async function enforceTransitionGuardrail(
  issueKey: string,
  toStatus: string,
  payload: AegisContractPayload
): Promise<void> {
  const blockedTargets = ['resolved', 'closed', 'done', 'completed', 'escalated'];
  const normalizedStatus = toStatus.trim().toLowerCase();

  if (
    blockedTargets.includes(normalizedStatus) &&
    payload.approvalGate.isMaterialIncident &&
    payload.approvalGate.status === 'PENDING_REVIEW'
  ) {
    const warning =
      `[AegisGrid DORA Guardrail Alert] Issue ${issueKey} moved to "${toStatus}" while DORA Materiality Gate is still PENDING_REVIEW. ` +
      `Operational Risk Officer sign-off is required before closing or escalating a Tier-0 material incident.`;
    try {
      await addJiraComment(issueKey, warning);
    } catch (err) {
      console.warn('Failed to post guardrail warning comment:', err);
    }
  }
}
