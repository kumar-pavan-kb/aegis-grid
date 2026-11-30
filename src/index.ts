import { Queue } from '@forge/events';
import { panelHandler } from './panel/resolvers';
import { handleRovoAction, handleRovoWriteAction } from './rovo/actions';
import { getIncidentPayload, saveIncidentPayload } from './storage/kvs-store';
import { enrichWithJiraIssueData } from './graph/rest-fallback';
import { enforceTransitionGuardrail } from './gates/jira-gate';

const enrichmentQueue = new Queue({ key: 'aegis-enrichment-queue' });

export { panelHandler };

export const rovoActionHandler = async (payload: { issueKey?: string }) => {
  return handleRovoAction(payload);
};

export const rovoWriteActionHandler = async (payload: {
  issueKey?: string;
  decision?: string;
  rationale?: string;
}) => {
  return handleRovoWriteAction(payload);
};

export const gateTriggerHandler = async (event: {
  issue?: { key?: string };
  changelog?: { items?: Array<{ field?: string; toString?: string }> };
}) => {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;

  const state = await getIncidentPayload(issueKey);
  await enrichmentQueue.push({ body: { issueKey } });

  const statusChange = event?.changelog?.items?.find((item) => item.field === 'status');
  if (statusChange?.toString) {
    await enforceTransitionGuardrail(issueKey, statusChange.toString, state);
  }
};

export const queueConsumerHandler = async (event: { body?: { issueKey?: string } }) => {
  const issueKey = event?.body?.issueKey;
  if (!issueKey) return;
  const stored = await getIncidentPayload(issueKey);
  const enriched = await enrichWithJiraIssueData(stored);
  await saveIncidentPayload(enriched);
  console.log(`[AegisGrid Queue Consumer] Refreshed blast radius in KVS for ${issueKey}`);
};
