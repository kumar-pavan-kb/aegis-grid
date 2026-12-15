import api, { route } from '@forge/api';
import {
  AegisContractPayload,
  BlastEdge,
  BlastNode,
  MaterialityCriterion,
  SeverityLevel,
} from '../types/contract';
import seedContract from '../../docs/json-contract.json';

interface AdfNode {
  type?: string;
  text?: string;
  content?: AdfNode[];
}

function extractPlainTextFromAdf(node: unknown): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node !== 'object') return '';

  const adf = node as AdfNode;
  const parts: string[] = [];
  if (typeof adf.text === 'string') {
    parts.push(adf.text);
  }
  if (Array.isArray(adf.content)) {
    for (const child of adf.content) {
      const childText = extractPlainTextFromAdf(child);
      if (childText) parts.push(childText);
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function parseOutageDurationMinutes(text: string): number {
  let maxMinutes = 0;

  const minRegex = /(\d+(?:\.\d+)?)\s*(?:mins?|minutes?)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = minRegex.exec(text)) !== null) {
    const val = Math.round(parseFloat(match[1]));
    if (!Number.isNaN(val) && val > maxMinutes) {
      maxMinutes = val;
    }
  }

  const hrRegex = /(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)\b/gi;
  while ((match = hrRegex.exec(text)) !== null) {
    const val = Math.round(parseFloat(match[1]) * 60);
    if (!Number.isNaN(val) && val > maxMinutes) {
      maxMinutes = val;
    }
  }

  return maxMinutes;
}

function parseAffectedClients(text: string): number {
  let maxClients = 0;
  const clientRegex =
    /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*([kKmM])?\s*(?:customers?|clients?|users?|accounts?|holders?)\b/gi;

  let match: RegExpExecArray | null;
  while ((match = clientRegex.exec(text)) !== null) {
    const rawNumber = parseFloat(match[1].replace(/,/g, ''));
    if (Number.isNaN(rawNumber)) continue;

    const suffix = (match[2] || '').toLowerCase();
    const multiplier = suffix === 'm' ? 1_000_000 : suffix === 'k' ? 1_000 : 1;
    const total = Math.round(rawNumber * multiplier);
    if (total > maxClients) {
      maxClients = total;
    }
  }

  return maxClients;
}

interface ParsedSignals {
  durationMinutes: number;
  affectedClients: number;
  hasAws: boolean;
  hasLedger: boolean;
  hasSepa: boolean;
  hasSwift: boolean;
  hasHsm: boolean;
  hasFraud: boolean;
  isBankingContext: boolean;
}

function analyzeTicketText(summary: string, descriptionText: string, priorityName: string): ParsedSignals {
  const combined = `${summary} ${descriptionText}`.toLowerCase();
  const durationMinutes = parseOutageDurationMinutes(combined);
  const affectedClients = parseAffectedClients(combined);

  const hasAws = /\b(aws|eu-central-1|cloud region|availability zone|eks|rds)\b/.test(combined);
  const hasLedger = /\b(ledger|core banking|payment database|account balance|settlement db)\b/.test(combined);
  const hasSepa = /\b(sepa|instant clearing|instant payment|clearing gateway|payment rail)\b/.test(combined);
  const hasSwift = /\b(swift|cross-border|iso\s*20022|nostro|correspondent)\b/.test(combined);
  const hasHsm = /\b(hsm|thales|kms|cryptographic|signing key|mtls)\b/.test(combined);
  const hasFraud = /\b(fraud|aml|sanctions|transaction scoring|risk engine)\b/.test(combined);

  const isBankingContext =
    hasAws ||
    hasLedger ||
    hasSepa ||
    hasSwift ||
    hasHsm ||
    hasFraud ||
    affectedClients >= 5000 ||
    (priorityName.toLowerCase() === 'highest' && durationMinutes >= 60);

  return {
    durationMinutes,
    affectedClients,
    hasAws,
    hasLedger,
    hasSepa,
    hasSwift,
    hasHsm,
    hasFraud,
    isBankingContext,
  };
}

function buildDynamicGraph(
  signals: ParsedSignals,
  summary: string
): { nodes: BlastNode[]; edges: BlastEdge[]; overallRiskScore: number } {
  if (!signals.isBankingContext) {
    const label = summary.length > 42 ? `${summary.slice(0, 39)}...` : summary || 'Internal IT Service';
    const severity: SeverityLevel = signals.durationMinutes >= 60 ? 'MEDIUM' : 'LOW';
    const score = Math.min(34, Math.max(14, 14 + Math.round(signals.durationMinutes / 10)));

    return {
      overallRiskScore: score,
      nodes: [
        {
          id: 'internal-service',
          label,
          category: 'MICROSERVICE',
          severity,
          ownerTeam: 'Enterprise IT Operations',
          rtoMinutes: 240,
          isRootCause: true,
          metadata: {
            region: 'Corporate Network',
            tier: 'Tier-3',
            activeClientsAffected: signals.affectedClients,
          },
        },
        {
          id: 'workforce-access',
          label: 'Internal Workforce Access',
          category: 'INFRASTRUCTURE',
          severity: 'LOW',
          ownerTeam: 'Workplace Engineering',
          rtoMinutes: 480,
          metadata: {
            region: 'Internal',
            tier: 'Tier-3',
          },
        },
      ],
      edges: [
        {
          id: 'e-internal-1',
          source: 'internal-service',
          target: 'workforce-access',
          relationship: 'DEPENDS_ON',
          isImpactedPath: false,
        },
      ],
    };
  }

  const canonical = JSON.parse(JSON.stringify(seedContract)) as AegisContractPayload;
  const activeClients = signals.affectedClients > 0 ? signals.affectedClients : 1200;
  const isSevere =
    signals.durationMinutes > 120 ||
    signals.affectedClients >= 10000 ||
    (signals.hasSepa && signals.hasLedger);

  const selectedIds = new Set<string>(['core-ledger', 'dora-filing']);
  if (signals.hasAws || isSevere) selectedIds.add('aws-euc1');
  if (signals.hasSepa || isSevere) selectedIds.add('sepa-gateway');
  if (signals.hasSwift || isSevere) selectedIds.add('swift-adapter');
  if (signals.hasHsm || isSevere) selectedIds.add('thales-hsm');
  if (signals.hasFraud || isSevere) selectedIds.add('fraud-scoring');

  const rootCauseId = signals.hasAws
    ? 'aws-euc1'
    : signals.hasLedger
      ? 'core-ledger'
      : signals.hasSepa
        ? 'sepa-gateway'
        : signals.hasSwift
          ? 'swift-adapter'
          : signals.hasHsm
            ? 'thales-hsm'
            : 'core-ledger';

  const nodes: BlastNode[] = canonical.nodes
    .filter((n) => selectedIds.has(n.id))
    .map((n) => {
      const directlyMentioned =
        (n.id === 'aws-euc1' && signals.hasAws) ||
        (n.id === 'core-ledger' && signals.hasLedger) ||
        (n.id === 'sepa-gateway' && signals.hasSepa) ||
        (n.id === 'swift-adapter' && signals.hasSwift) ||
        (n.id === 'thales-hsm' && signals.hasHsm) ||
        (n.id === 'fraud-scoring' && signals.hasFraud);

      let severity: SeverityLevel = n.severity;
      if (!isSevere && !directlyMentioned && n.id !== 'dora-filing') {
        severity = 'MEDIUM';
      } else if (directlyMentioned && (signals.durationMinutes > 60 || signals.affectedClients >= 10000)) {
        severity = 'CRITICAL';
      }

      return {
        ...n,
        isRootCause: n.id === rootCauseId,
        severity,
        metadata: {
          ...n.metadata,
          activeClientsAffected:
            n.category === 'REGULATORY_PROCESS' ? undefined : activeClients,
        },
      };
    });

  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges: BlastEdge[] = canonical.edges
    .filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target))
    .map((e) => ({
      ...e,
      isImpactedPath: isSevere || e.source === rootCauseId,
    }));

  const durationPoints = Math.min(28, Math.round(signals.durationMinutes / 5));
  const clientPoints = Math.min(28, Math.round(signals.affectedClients / 1200));
  const criticalNodesCount = nodes.filter((n) => n.severity === 'CRITICAL').length;
  const keywordPoints = Math.min(30, criticalNodesCount * 7);
  const overallRiskScore = Math.min(96, Math.max(38, 12 + durationPoints + clientPoints + keywordPoints));

  return { nodes, edges, overallRiskScore };
}

function buildDynamicCriteria(
  signals: ParsedSignals,
  existingCriteria: MaterialityCriterion[]
): MaterialityCriterion[] {
  const prevMap = new Map(existingCriteria.map((c) => [c.id, c]));

  const crit1Breached =
    signals.durationMinutes > 120 &&
    (signals.hasSepa || signals.hasSwift || signals.hasLedger || signals.hasAws);

  const crit2Breached = signals.affectedClients >= 10000;

  const crit3Auto =
    signals.hasLedger ||
    ((signals.hasSepa || signals.hasSwift || signals.hasAws) &&
      (signals.durationMinutes > 120 || signals.affectedClients >= 10000));

  const prevCrit3 = prevMap.get('crit-3');
  const prevCrit4 = prevMap.get('crit-4');

  const crit3Checked =
    prevCrit3 && !prevCrit3.autoDetected && prevCrit3.checked ? true : crit3Auto;

  return [
    {
      id: 'crit-1',
      code: 'DORA-ART18-1A',
      title: 'Critical Payment Rail Degraded > 2 Hours',
      description:
        'Critical ICT service or payment rail downtime exceeded the 120-minute DORA tolerance window.',
      autoDetected: crit1Breached,
      checked: crit1Breached,
      thresholdValue: `${signals.durationMinutes} mins observed (Threshold: 120 mins)`,
    },
    {
      id: 'crit-2',
      code: 'DORA-ART18-1B',
      title: 'Affected Clients Exceed Materiality Threshold',
      description: 'Volume of banking clients experiencing delayed or failed settlement.',
      autoDetected: crit2Breached,
      checked: crit2Breached,
      thresholdValue: `${signals.affectedClients.toLocaleString('en-US')} clients (Threshold: 10,000)`,
    },
    {
      id: 'crit-3',
      code: 'DORA-ART18-1C',
      title: 'Critical Function / Core Ledger Impact Confirmed',
      description: 'Confirm whether Tier-0 Core Banking or clearing functions require formal escalation.',
      autoDetected: crit3Auto,
      checked: crit3Checked,
      thresholdValue: signals.isBankingContext ? 'Tier-0 Core Function' : 'No Tier-0 Banking Impact',
    },
    {
      id: 'crit-4',
      code: 'DORA-ART18-2',
      title: 'Repeated Incident Within 6-Month Window',
      description: 'Check if a materially similar regional incident occurred in the past 180 days.',
      autoDetected: false,
      checked: prevCrit4?.checked ?? false,
      thresholdValue: '0 prior incidents in 180d',
    },
  ];
}

export async function enrichWithJiraIssueData(
  payload: AegisContractPayload
): Promise<AegisContractPayload> {
  try {
    const res = await api
      .asApp()
      .requestJira(
        route`/rest/api/3/issue/${payload.incidentKey}?fields=summary,description,priority,issuelinks`
      );

    if (!res.ok) {
      return payload;
    }

    const issueData = await res.json();
    const summary: string = issueData?.fields?.summary || payload.incidentTitle;
    const descriptionText = extractPlainTextFromAdf(issueData?.fields?.description);
    const priorityName: string = issueData?.fields?.priority?.name || 'Medium';
    const links: Array<{
      id?: string;
      outwardIssue?: { key?: string; fields?: { summary?: string } };
      inwardIssue?: { key?: string; fields?: { summary?: string } };
    }> = issueData?.fields?.issuelinks ?? [];

    let baseNodes: BlastNode[];
    let baseEdges: BlastEdge[];
    let overallRiskScore: number;
    let materialityCriteria: MaterialityCriterion[];

    if (payload.scenarioMode === 'SEPA_REFERENCE') {
      const canonical = JSON.parse(JSON.stringify(seedContract)) as AegisContractPayload;
      baseNodes = canonical.nodes;
      baseEdges = canonical.edges;
      overallRiskScore = canonical.overallRiskScore;
      materialityCriteria = payload.materialityCriteria;
    } else {
      const signals = analyzeTicketText(summary, descriptionText, priorityName);
      const dynamicGraph = buildDynamicGraph(signals, summary);
      baseNodes = dynamicGraph.nodes;
      baseEdges = dynamicGraph.edges;
      overallRiskScore = dynamicGraph.overallRiskScore;
      materialityCriteria = buildDynamicCriteria(signals, payload.materialityCriteria);
    }

    const nodes: BlastNode[] = [...baseNodes];
    const edges: BlastEdge[] = [...baseEdges];

    for (const link of links) {
      const linked = link.outwardIssue || link.inwardIssue;
      if (!linked?.key) continue;

      const nodeId = `jira-${linked.key.toLowerCase()}`;
      if (!nodes.some((n) => n.id === nodeId)) {
        const anchorId = nodes.some((n) => n.id === 'core-ledger')
          ? 'core-ledger'
          : nodes[0]?.id || 'internal-service';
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
          source: anchorId,
          target: nodeId,
          relationship: 'DEPENDS_ON',
          isImpactedPath: true,
        });
      }
    }

    const checkedCount = materialityCriteria.filter((c) => c.checked).length;
    const isMaterialIncident =
      payload.scenarioMode === 'SEPA_REFERENCE' ? true : checkedCount >= 2;

    return {
      ...payload,
      incidentTitle: summary,
      dataSource: 'JIRA_ENRICHED',
      scenarioMode: payload.scenarioMode || 'DYNAMIC',
      overallRiskScore,
      nodes,
      edges,
      materialityCriteria,
      approvalGate: {
        ...payload.approvalGate,
        isMaterialIncident,
      },
    };
  } catch (err) {
    console.warn('REST enrichment fallback skipped:', err);
    return payload;
  }
}
