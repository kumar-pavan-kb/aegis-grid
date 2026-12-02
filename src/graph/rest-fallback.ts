import api, { route } from '@forge/api';
import { AegisContractPayload, BlastEdge, BlastNode } from '../types/contract';

export async function enrichWithJiraIssueData(
  payload: AegisContractPayload
): Promise<AegisContractPayload> {
  try {
    const res = await api
      .asApp()
      .requestJira(route`/rest/api/3/issue/${payload.incidentKey}?fields=summary,priority,issuelinks`);

    if (!res.ok) {
      return payload;
    }

    const issueData = await res.json();
    const summary: string | undefined = issueData?.fields?.summary;
    const links: Array<{
      id?: string;
      type?: { outward?: string };
      outwardIssue?: { key?: string; fields?: { summary?: string } };
      inwardIssue?: { key?: string; fields?: { summary?: string } };
    }> = issueData?.fields?.issuelinks ?? [];

    const nodes: BlastNode[] = [...payload.nodes];
    const edges: BlastEdge[] = [...payload.edges];

    for (const link of links) {
      const linked = link.outwardIssue || link.inwardIssue;
      if (!linked?.key) continue;

      const nodeId = `jira-${linked.key.toLowerCase()}`;
      if (!nodes.some((n) => n.id === nodeId)) {
        nodes.push({
          id: nodeId,
          label: `${linked.key}: ${linked.fields?.summary || 'Linked Incident'}`,
          category: 'MICROSERVICE',
          severity: 'HIGH',
          ownerTeam: 'Linked Jira Incident',
          rtoMinutes: 60,
        });
        edges.push({
          id: `edge-${link.id || linked.key}`,
          source: 'core-ledger',
          target: nodeId,
          relationship: 'DEPENDS_ON',
          isImpactedPath: true,
        });
      }
    }

    return {
      ...payload,
      incidentTitle: summary || payload.incidentTitle,
      dataSource: 'JIRA_ENRICHED',
      nodes,
      edges,
    };
  } catch (err) {
    console.warn('REST enrichment fallback skipped:', err);
    return payload;
  }
}

