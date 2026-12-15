export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'HEALTHY';
export type NodeCategory =
  | 'INFRASTRUCTURE'
  | 'MICROSERVICE'
  | 'PAYMENT_RAIL'
  | 'VENDOR'
  | 'REGULATORY_PROCESS';
export type GateStatus =
  | 'PENDING_REVIEW'
  | 'APPROVED_FOR_ESCALATION'
  | 'CLEARED_NON_MATERIAL'
  | 'BLOCKED';

export interface BlastNode {
  id: string;
  label: string;
  category: NodeCategory;
  severity: SeverityLevel;
  ownerTeam: string;
  rtoMinutes: number;
  isRootCause?: boolean;
  metadata?: {
    region?: string;
    tier?: string;
    activeClientsAffected?: number;
  };
}

export interface BlastEdge {
  id: string;
  source: string;
  target: string;
  relationship: 'HOSTS' | 'DEPENDS_ON' | 'SETTLES_VIA' | 'PROVIDED_BY';
  isImpactedPath: boolean;
}

export interface MaterialityCriterion {
  id: string;
  code: string;
  title: string;
  description: string;
  autoDetected: boolean;
  checked: boolean;
  thresholdValue: string;
}

export interface ApprovalGateState {
  status: GateStatus;
  requiredRole: string;
  decidedBy?: string;
  decidedAt?: string;
  rationale?: string;
  isMaterialIncident: boolean;
}

export interface AegisContractPayload {
  incidentKey: string;
  incidentTitle: string;
  lastUpdated: string;
  dataSource: 'TEAMWORK_GRAPH' | 'REST_FALLBACK' | 'JIRA_ENRICHED' | 'MOCK_PREVIEW';
  scenarioMode?: 'DYNAMIC' | 'SEPA_REFERENCE';
  overallRiskScore: number;
  nodes: BlastNode[];
  edges: BlastEdge[];
  materialityCriteria: MaterialityCriterion[];
  approvalGate: ApprovalGateState;
}

export interface ToggleChecklistInput {
  issueKey: string;
  itemId: string;
  checked: boolean;
}

export interface SubmitApprovalGateInput {
  issueKey: string;
  decision: 'APPROVED_FOR_ESCALATION' | 'CLEARED_NON_MATERIAL';
  rationale: string;
}

export interface ResetDemoInput {
  issueKey: string;
}
