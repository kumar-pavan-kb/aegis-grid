export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type ApprovalDecision = 'APPROVED_FOR_ESCALATION' | 'CLEARED_NON_MATERIAL';

export type ApprovalStatus = 'PENDING_REVIEW' | ApprovalDecision;

export interface BlastRadiusNode {
  id: string;
  label: string;
  category: string;
  severity: SeverityLevel;
  ownerTeam: string;
  rtoMinutes: number;
  isRootCause?: boolean;
}

export interface BlastRadiusEdge {
  source: string;
  target: string;
  relationship: string;
  isImpactedPath: boolean;
}

export interface MaterialityCriterion {
  id: string;
  articleRef: string;
  label: string;
  thresholdText: string;
  observedValue: string;
  checked: boolean;
}

export interface ApprovalGateState {
  status: ApprovalStatus;
  isMaterialIncident: boolean;
  decidedBy?: string | null;
  decidedAt?: string | null;
  rationale?: string | null;
}

export interface AegisContractPayload {
  incidentKey: string;
  incidentTitle: string;
  dataSource: string;
  overallRiskScore: number;
  nodes: BlastRadiusNode[];
  edges: BlastRadiusEdge[];
  materialityCriteria: MaterialityCriterion[];
  approvalGate: ApprovalGateState;
}

