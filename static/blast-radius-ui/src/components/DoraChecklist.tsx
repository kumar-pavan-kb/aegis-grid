import React from 'react';
import type { MaterialityCriterion } from '../types/contract';

interface DoraChecklistProps {
  criteria: MaterialityCriterion[];
  busyItemId: string | null;
  onToggle: (itemId: string, checked: boolean) => Promise<void>;
}

export const DoraChecklist: React.FC<DoraChecklistProps> = ({
  criteria,
  busyItemId,
  onToggle,
}) => {
  const checkedCount = criteria.filter((item) => item.checked).length;

  return (
    <section className="panel checklist-panel">
      <div className="panel-header">
        <h2>EU DORA Article 18 Materiality Checklist</h2>
        <span className="meta-pill">
          {checkedCount} / {criteria.length} Criteria Met
        </span>
      </div>

      <ul className="checklist-items">
        {criteria.map((item) => {
          const isBusy = busyItemId === item.id;
          return (
            <li key={item.id} className={`checklist-row ${item.checked ? 'is-checked' : ''}`}>
              <label className="checklist-label">
                <input
                  type="checkbox"
                  checked={item.checked}
                  disabled={isBusy}
                  onChange={(e) => void onToggle(item.id, e.target.checked)}
                />
                <div className="checklist-content">
                  <div className="checklist-title-line">
                    <span className="article-ref">{item.articleRef}</span>
                    <strong>{item.label}</strong>
                  </div>
                  <div className="checklist-metrics">
                    <span>Threshold: {item.thresholdText}</span>
                    <span>Observed: {item.observedValue}</span>
                  </div>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
};