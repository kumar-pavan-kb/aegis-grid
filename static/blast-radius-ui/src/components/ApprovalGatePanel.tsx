import React, { useEffect, useState } from 'react';
import type { ApprovalDecision, ApprovalGateState } from '../types/contract';

interface ApprovalGatePanelProps {
  gate: ApprovalGateState;
  isSubmitting: boolean;
  onSubmitDecision: (decision: ApprovalDecision, rationale: string) => Promise<void>;
}

export const ApprovalGatePanel: React.FC<ApprovalGatePanelProps> = ({
  gate,
  isSubmitting,
  onSubmitDecision,
}) => {
  const [rationale, setRationale] = useState<string>(gate.rationale ?? '');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setRationale(gate.rationale ?? '');
    setValidationError(null);
  }, [gate.rationale, gate.status]);

  const handleDecision = async (decision: ApprovalDecision) => {
    const trimmed = rationale.trim();
    if (trimmed.length < 10) {
      setValidationError('Enter a substantive risk rationale (at least 10 characters) before submitting.');
      return;
    }
    setValidationError(null);
    await onSubmitDecision(decision, trimmed);
  };

  return (
    <section className="panel approval-panel">
      <div className="panel-header">
        <h2>Operational Risk Officer Approval Gate</h2>
        <span className={`status-badge status-${gate.status.toLowerCase()}`}>{gate.status}</span>
      </div>

      <div className="gate-metadata">
        <div>
          <strong>Material Incident:</strong>{' '}
          {gate.isMaterialIncident ? 'Yes (Material)' : 'No (Non-Material)'}
        </div>
        <div>
          <strong>Decided By:</strong> {gate.decidedBy || 'Pending'}
        </div>
        <div>
          <strong>Decided At:</strong> {gate.decidedAt || 'Pending'}
        </div>
        <div>
          <strong>Recorded Rationale:</strong> {gate.rationale || 'None recorded yet'}
        </div>
      </div>

      <div className="gate-form">
        <label htmlFor="risk-rationale">Risk Officer Rationale</label>
        <textarea
          id="risk-rationale"
          rows={3}
          value={rationale}
          disabled={isSubmitting}
          placeholder="Document materiality findings, SLA/RTO impact, and escalation justification..."
          onChange={(e) => setRationale(e.target.value)}
        />
        {validationError && <p className="error-text">{validationError}</p>}

        <div className="gate-actions">
          <button
            type="button"
            className="btn-escalate"
            disabled={isSubmitting}
            onClick={() => void handleDecision('APPROVED_FOR_ESCALATION')}
          >
            Approve for Escalation
          </button>
          <button
            type="button"
            className="btn-clear"
            disabled={isSubmitting}
            onClick={() => void handleDecision('CLEARED_NON_MATERIAL')}
          >
            Clear as Non-Material
          </button>
        </div>
      </div>
    </section>
  );
};
