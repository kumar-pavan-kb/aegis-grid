import React from 'react';
import type { MaterialityCriterion } from '../types/contract';

interface DoraChecklistProps {
  criteria: MaterialityCriterion[];
  busyItemId: string | null;
  onToggle: (itemId: string, checked: boolean) => Promise<void>;
}

type FlexibleCriterion = MaterialityCriterion & {
  code?: string;
  title?: string;
  description?: string;
  thresholdValue?: string;
  autoDetected?: boolean;
};

export const DoraChecklist: React.FC<DoraChecklistProps> = ({
  criteria,
  busyItemId,
  onToggle,
}) => {
  const checkedCount = criteria.filter((item) => item.checked).length;

  return (
    <section className="panel checklist-panel">
      <div className="panel-header">
        <div>
          <h2>EU DORA Article 18 Materiality Checklist</h2>
          <p className="panel-subtitle">
            Evaluate regulatory materiality thresholds (2+ criteria indicate a major incident).
          </p>
        </div>
        <span className="meta-pill">
          {checkedCount} / {criteria.length} Met
        </span>
      </div>

      <ul className="checklist-items">
        {criteria.map((rawItem) => {
          const item = rawItem as FlexibleCriterion;
          const isBusy = busyItemId === item.id;
          const codeBadge = item.articleRef || item.code || 'DORA-ART18';
          const headline = item.label || item.title || 'Materiality Criterion';
          const detailText =
            item.description ||
            [item.thresholdText, item.observedValue].filter(Boolean).join(' · ');
          const metricTag =
            item.thresholdValue ||
            [item.thresholdText, item.observedValue].filter(Boolean).join(' | ');

          return (
            <li
              key={item.id}
              className={`checklist-row ${item.checked ? 'is-checked' : ''}`}
            >
              <label className="checklist-label">
                <input
                  type="checkbox"
                  checked={item.checked}
                  disabled={isBusy}
                  onChange={(e) => void onToggle(item.id, e.target.checked)}
                />
                <div className="checklist-content">
                  <div className="checklist-top-row">
                    <span className="code-badge">{codeBadge}</span>
                    {item.autoDetected && (
                      <span className="auto-badge">Auto-Evaluated</span>
                    )}
                    {isBusy && <span className="sync-tag">Saving...</span>}
                  </div>
                  <div className="checklist-title">{headline}</div>
                  {detailText && <p className="checklist-desc">{detailText}</p>}
                  {metricTag && <div className="checklist-metric">{metricTag}</div>}
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
};