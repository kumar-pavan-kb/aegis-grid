import Resolver from '@forge/resolver';
import {
  AegisContractPayload,
  ResetDemoInput,
  SubmitApprovalGateInput,
  ToggleChecklistInput,
} from '../types/contract';
import {
  getIncidentPayload,
  loadReferenceScenarioInKvs,
  recordApprovalDecisionInKvs,
  resetIncidentInKvs,
  saveIncidentPayload,
  toggleChecklistItemInKvs,
} from '../storage/kvs-store';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';
import { postGovernanceAuditComment, resolveActorDisplayName } from '../gates/jira-gate';

const ALLOWED_DECISIONS = ['APPROVED_FOR_ESCALATION', 'CLEARED_NON_MATERIAL'] as const;

function requireIssueKey(candidate?: string): string {
  const key = candidate?.trim().toUpperCase();
  if (!key || !/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) {
    throw new Error('A valid Jira issue context is required.');
  }
  return key;
}

const resolver = new Resolver();

resolver.define('getBlastRadiusData', async ({ payload, context }): Promise<AegisContractPayload> => {
  const inputKey = (payload as { issueKey?: string })?.issueKey;
  const issueKey = requireIssueKey((context.extension?.issue?.key as string) || inputKey);
  const stored = await getIncidentPayload(issueKey);
  const enriched = await enrichWithJiraIssueData(stored);
  return saveIncidentPayload(enriched);
});

resolver.define(
  'toggleChecklistItem',
  async ({ payload, context }): Promise<AegisContractPayload> => {
    const input = payload as ToggleChecklistInput;
    const issueKey = requireIssueKey((context.extension?.issue?.key as string) || input?.issueKey);
    return toggleChecklistItemInKvs({ ...input, issueKey });
  }
);

resolver.define(
  'submitApprovalGate',
  async ({ payload, context }): Promise<AegisContractPayload> => {
    const input = payload as SubmitApprovalGateInput;
    const issueKey = requireIssueKey((context.extension?.issue?.key as string) || input?.issueKey);

    if (!input?.decision || !ALLOWED_DECISIONS.includes(input.decision)) {
      throw new Error('Invalid DORA gate decision.');
    }
    const rationale = input?.rationale?.trim();
    if (!rationale || rationale.length < 10) {
      throw new Error('Enter a substantive risk rationale (at least 10 characters).');
    }

    const decidedBy = await resolveActorDisplayName(context.accountId as string, false);
    const updated = await recordApprovalDecisionInKvs(
      { issueKey, decision: input.decision, rationale },
      decidedBy
    );
    await postGovernanceAuditComment(updated);
    return updated;
  }
);

resolver.define('resetDemoState', async ({ payload, context }): Promise<AegisContractPayload> => {
  const input = payload as ResetDemoInput;
  const issueKey = requireIssueKey((context.extension?.issue?.key as string) || input?.issueKey);
  return resetIncidentInKvs(issueKey);
});

resolver.define(
  'loadReferenceScenario',
  async ({ payload, context }): Promise<AegisContractPayload> => {
    const input = payload as ResetDemoInput;
    const issueKey = requireIssueKey((context.extension?.issue?.key as string) || input?.issueKey);
    return loadReferenceScenarioInKvs(issueKey);
  }
);

export const panelHandler = resolver.getDefinitions();
