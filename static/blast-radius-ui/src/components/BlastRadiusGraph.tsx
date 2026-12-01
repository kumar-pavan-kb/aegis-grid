import React, { useMemo, useState } from 'react';
import type { BlastRadiusEdge, BlastRadiusNode } from '../types/contract';

interface BlastRadiusGraphProps {
  nodes: BlastRadiusNode[];
  edges: BlastRadiusEdge[];
}

export const BlastRadiusGraph: React.FC<BlastRadiusGraphProps> = ({ nodes, edges }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(nodes[0]?.id ?? null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, BlastRadiusNode>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [nodes]);

  const impactedNodeIds = useMemo(() => {
    const set = new Set<string>();
    for (const edge of edges) {
      if (edge.isImpactedPath) {
        set.add(edge.source);
        set.add(edge.target);
      }
    }
    return set;
  }, [edges]);

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;

  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter((e) => e.source === selectedNodeId || e.target === selectedNodeId);
  }, [edges, selectedNodeId]);

  return (
    <section className="panel graph-panel">
      <div className="panel-header">
        <h2>Interactive Blast-Radius Dependency Graph</h2>
        <span className="meta-pill">
          {nodes.length} Nodes · {edges.length} Dependencies ·{' '}
          {edges.filter((e) => e.isImpactedPath).length} Impacted Paths
        </span>
      </div>

      <div className="node-grid">
        {nodes.map((node) => {
          const isHighRisk = node.severity === 'CRITICAL' || node.severity === 'HIGH';
          const isImpacted = impactedNodeIds.has(node.id);
          const isSelected = node.id === selectedNodeId;

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNodeId(node.id)}
              className={[
                'node-card',
                isHighRisk ? 'node-high-severity' : 'node-normal-severity',
                isImpacted ? 'node-impacted' : '',
                isSelected ? 'node-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="node-top-row">
                <span className={`severity-badge severity-${node.severity.toLowerCase()}`}>
                  {node.severity}
                </span>
                {isImpacted && <span className="impacted-tag">IMPACTED PATH</span>}
              </div>
              <div className="node-title">{node.label}</div>
              <div className="node-meta">
                <span>Category: {node.category}</span>
                <span>Owner: {node.ownerTeam}</span>
                <span>RTO: {node.rtoMinutes} min</span>
              </div>
            </button>
          );
        })}
      </div>

      {selectedNode && (
        <div className="node-inspector">
          <h3>
            Selected Service: {selectedNode.label} ({selectedNode.id})
          </h3>
          <p>
            Severity: <strong>{selectedNode.severity}</strong> | Category: {selectedNode.category} |
            Owner Team: {selectedNode.ownerTeam} | RTO: {selectedNode.rtoMinutes} mins
          </p>
          <div className="edge-list">
            <strong>Linked Dependencies:</strong>
            {connectedEdges.length === 0 ? (
              <span>None</span>
            ) : (
              <ul>
                {connectedEdges.map((edge, idx) => (
                  <li
                    key={`${edge.source}-${edge.target}-${idx}`}
                    className={edge.isImpactedPath ? 'edge-impacted' : 'edge-normal'}
                  >
                    <code>{edge.source}</code> -&gt; <code>{edge.target}</code> ({edge.relationship})
                    {edge.isImpactedPath ? ' [IMPACTED]' : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="all-edges-box">
        <h3>Dependency Edges</h3>
        <ul>
          {edges.map((edge, index) => (
            <li
              key={`${edge.source}-${edge.target}-${index}`}
              className={edge.isImpactedPath ? 'edge-impacted' : 'edge-normal'}
            >
              <strong>{edge.source}</strong> -&gt; <strong>{edge.target}</strong> ·{' '}
              <span>{edge.relationship}</span> ·{' '}
              <span>{edge.isImpactedPath ? 'Impacted Path (true)' : 'Standard Path (false)'}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};