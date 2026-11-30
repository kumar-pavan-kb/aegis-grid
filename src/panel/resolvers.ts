import Resolver from '@forge/resolver';
import {
  AegisContractPayload,
  ResetDemoInput,
  SubmitApprovalGateInput,
  ToggleChecklistInput,
} from '../types/contract';
import {
  getIncidentPayload,
  recordApprovalDecisionInKvs,
  resetIncidentInKvs,
  saveIncidentPayload,
  toggleChecklistItemInKvs,
} from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';
import { postGovernanceAuditComment } from '../gates/jira-gate';

const resolver = new Resolver();

resolver.define('getBlastRadiusData', async ({ context }): Promise<AegisContractPayload> => {
  const issueKey = (context.extension?.issue?.key as string) || 'AEGIS-1';
  const stored = await getIncidentPayload(issueKey);
  const enriched = await enrichWithJiraIssueData(stored);
  return saveIncidentPayload(enriched);
});

resolver.define(
  'toggleChecklistItem',
  async ({ payload, context }): Promise<AegisContractPayload> => {
    const input = payload as ToggleChecklistInput;
    const issueKey = input?.issueKey || (context.extension?.issue?.key as string) || 'AEGIS-1';
    return toggleChecklistItemInKvs({ ...input, issueKey });
  }
);

resolver.define(
  'submitApprovalGate',
  async ({ payload, context }): Promise<AegisContractPayload> => {
    const input = payload as SubmitApprovalGateInput;
    const issueKey = input?.issueKey || (context.extension?.issue?.key as string) || 'AEGIS-1';
    const decidedBy = (context.accountId as string) || 'Operational Risk Officer';
    const updated = await recordApprovalDecisionInKvs({ ...input, issueKey }, decidedBy);
    await postGovernanceAuditComment(updated);
    return updated;
  }
);

resolver.define('resetDemoState', async ({ payload, context }): Promise<AegisContractPayload> => {
  const input = payload as ResetDemoInput;
  const issueKey = input?.issueKey || (context.extension?.issue?.key as string) || 'AEGIS-1';
  const fresh = await resetIncidentInKvs(issueKey);
  const enriched = await enrichWithJiraIssueData(fresh);
  return saveIncidentPayload(enriched);
});

export const panelHandler = resolver.getDefinitions();
