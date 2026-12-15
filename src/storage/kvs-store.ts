import { kvs } from '@forge/kvs';
import {
  AegisContractPayload,
  SubmitApprovalGateInput,
  ToggleChecklistInput,
} from '../types/contract';
import seedContract from '../../docs/json-contract.json';
import { enrichWithJiraIssueData } from '../graph/rest-fallback';

const keyFor = (issueKey: string) => `aegis:incident:${issueKey.toUpperCase()}`;

export function buildSeedPayload(
  issueKey: string,
  scenarioMode: 'DYNAMIC' | 'SEPA_REFERENCE' = 'DYNAMIC'
): AegisContractPayload {
  return {
    ...(JSON.parse(JSON.stringify(seedContract)) as AegisContractPayload),
    incidentKey: issueKey.toUpperCase(),
    scenarioMode,
    lastUpdated: new Date().toISOString(),
  };
}

export async function getIncidentPayload(issueKey: string): Promise<AegisContractPayload> {
  const normalized = issueKey.toUpperCase();
  const existing = await kvs.get<AegisContractPayload>(keyFor(normalized));
  if (existing) {
    return existing;
  }
  const initial = await enrichWithJiraIssueData(buildSeedPayload(normalized, 'DYNAMIC'));
  await kvs.set(keyFor(normalized), initial);
  return initial;
}

export async function saveIncidentPayload(
  payload: AegisContractPayload
): Promise<AegisContractPayload> {
  const updated: AegisContractPayload = {
    ...payload,
    lastUpdated: new Date().toISOString(),
  };
  await kvs.set(keyFor(updated.incidentKey), updated);
  return updated;
}

export async function toggleChecklistItemInKvs(
  input: ToggleChecklistInput
): Promise<AegisContractPayload> {
  const current = await getIncidentPayload(input.issueKey);
  const updatedCriteria = current.materialityCriteria.map((item) =>
    item.id === input.itemId ? { ...item, checked: input.checked } : item
  );

  const checkedCount = updatedCriteria.filter((c) => c.checked).length;
  const isMaterial = checkedCount >= 2;

  return saveIncidentPayload({
    ...current,
    materialityCriteria: updatedCriteria,
    approvalGate: {
      ...current.approvalGate,
      isMaterialIncident: isMaterial,
      status:
        isMaterial !== current.approvalGate.isMaterialIncident &&
        current.approvalGate.status !== 'PENDING_REVIEW'
          ? 'PENDING_REVIEW'
          : current.approvalGate.status,
    },
  });
}

export async function recordApprovalDecisionInKvs(
  input: SubmitApprovalGateInput,
  decidedBy: string
): Promise<AegisContractPayload> {
  const current = await getIncidentPayload(input.issueKey);
  return saveIncidentPayload({
    ...current,
    approvalGate: {
      ...current.approvalGate,
      status: input.decision,
      rationale: input.rationale,
      decidedBy,
      decidedAt: new Date().toISOString(),
    },
  });
}

export async function resetIncidentInKvs(issueKey: string): Promise<AegisContractPayload> {
  const normalized = issueKey.toUpperCase();
  const fresh = await enrichWithJiraIssueData(buildSeedPayload(normalized, 'DYNAMIC'));
  await kvs.set(keyFor(normalized), fresh);
  return fresh;
}

export async function loadReferenceScenarioInKvs(
  issueKey: string
): Promise<AegisContractPayload> {
  const normalized = issueKey.toUpperCase();
  const reference = await enrichWithJiraIssueData(
    buildSeedPayload(normalized, 'SEPA_REFERENCE')
  );
  await kvs.set(keyFor(normalized), reference);
  return reference;
}
