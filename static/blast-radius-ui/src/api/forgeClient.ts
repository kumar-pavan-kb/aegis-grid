import { invoke } from '@forge/bridge';
import type { AegisContractPayload, ApprovalDecision } from '../types/contract';

function unwrapContract(raw: unknown): AegisContractPayload | null {
  if (!raw || typeof raw !== 'object') return null;

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.incidentKey === 'string') {
    return candidate as unknown as AegisContractPayload;
  }

  if (candidate.payload && typeof candidate.payload === 'object') {
    const inner = candidate.payload as Record<string, unknown>;
    if (typeof inner.incidentKey === 'string') {
      return inner as unknown as AegisContractPayload;
    }
  }

  return null;
}

async function loadLocalFallback(): Promise<AegisContractPayload> {
  const paths = [
    '../../docs/json-contract.json',
    '/docs/json-contract.json',
    './json-contract.json',
  ];

  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (response.ok) {
        const data = (await response.json()) as AegisContractPayload;
        return {
          ...data,
          dataSource: data.dataSource || 'LOCAL_FALLBACK',
        };
      }
    } catch {
      // Try next local fallback path outside Jira
    }
  }

  throw new Error('Failed to load contract from @forge/bridge or local json-contract.json.');
}

export async function getBlastRadiusData(issueKey: string): Promise<AegisContractPayload> {
  try {
    const raw = await invoke('getBlastRadiusData', { issueKey });
    const parsed = unwrapContract(raw);
    if (parsed) return parsed;
    throw new Error('Invalid payload returned from getBlastRadiusData.');
  } catch (err) {
    throw err instanceof Error ? err : new Error('Failed to load incident telemetry from Forge.');
  }
}

export async function toggleChecklistItem(params: {
  issueKey: string;
  itemId: string;
  checked: boolean;
}): Promise<AegisContractPayload> {
  const raw = await invoke('toggleChecklistItem', params);
  const parsed = unwrapContract(raw);
  if (!parsed) throw new Error('Invalid payload from toggleChecklistItem');
  return parsed;
}

export async function submitApprovalGate(params: {
  issueKey: string;
  decision: ApprovalDecision;
  rationale: string;
}): Promise<AegisContractPayload> {
  const raw = await invoke('submitApprovalGate', params);
  const parsed = unwrapContract(raw);
  if (!parsed) throw new Error('Invalid payload from submitApprovalGate');
  return parsed;
}

export async function resetDemoState(params: {
  issueKey: string;
}): Promise<AegisContractPayload> {
  const raw = await invoke('resetDemoState', params);
  const parsed = unwrapContract(raw);
  if (!parsed) throw new Error('Invalid payload from resetDemoState');
  return parsed;
}
