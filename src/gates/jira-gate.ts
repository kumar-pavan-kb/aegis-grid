import api, { route } from '@forge/api';
import { AegisContractPayload } from '../types/contract';

export async function postGovernanceAuditComment(payload: AegisContractPayload): Promise<void> {
  const { approvalGate, incidentKey, overallRiskScore } = payload;
  const auditText =
    `[AegisGrid DORA Governance Gate] Decision: ${approvalGate.status} | ` +
    `Risk Score: ${overallRiskScore}/100 | Material Incident: ${approvalGate.isMaterialIncident ? 'YES' : 'NO'} | ` +
    `Decided By: ${approvalGate.decidedBy || 'System'} | Rationale: ${approvalGate.rationale || 'N/A'}`;

  try {
    await api.asApp().requestJira(route`/rest/api/3/issue/${incidentKey}/comment`, {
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
              content: [{ type: 'text', text: auditText }],
            },
          ],
        },
      }),
    });
  } catch (err) {
    console.warn('Failed to post governance audit comment:', err);
  }
}
