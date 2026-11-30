import { panelHandler } from './panel/resolvers';
import { handleRovoAction } from './rovo/actions';
import { getIncidentPayload } from './storage/kvs-store';

export { panelHandler };

export const rovoActionHandler = async (payload: { issueKey?: string }) => {
  return handleRovoAction(payload);
};

export const gateTriggerHandler = async (event: { issue?: { key?: string } }) => {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  const state = await getIncidentPayload(issueKey);
  console.log(
    `[AegisGrid Gate Trigger] Issue ${issueKey} updated | Gate Status: ${state.approvalGate.status} | Material: ${state.approvalGate.isMaterialIncident}`
  );
};

export const queueConsumerHandler = async (event: unknown) => {
  console.log('[AegisGrid Queue Consumer] Processed async enrichment payload:', JSON.stringify(event));
};
