import React, { useMemo, useState } from 'react';
import type { BlastRadiusEdge, BlastRadiusNode } from '../types/contract';

interface BlastRadiusGraphProps {
  nodes: BlastRadiusNode[];
  edges: BlastRadiusEdge[];
}

interface PositionedNode {
  node: BlastRadiusNode;
  x: number;
  y: number;
  width: number;
  height: number;
}

const NODE_W = 200;
const NODE_H = 74;
const SVG_W = 1140;
const SVG_H = 360;

function computeLayout(nodes: BlastRadiusNode[], edges: BlastRadiusEdge[]): PositionedNode[] {
  const depthMap = new Map<string, number>();
  const incomingCount = new Map<string, number>();

  for (const n of nodes) {
    depthMap.set(n.id, n.isRootCause ? 0 : 1);
    incomingCount.set(n.id, 0);
  }
  for (const e of edges) {
    incomingCount.set(e.target, (incomingCount.get(e.target) ?? 0) + 1);
  }

  // Relax depths along directed edges for clean left-to-right propagation layers
  for (let pass = 0; pass < nodes.length; pass++) {
    for (const e of edges) {
      const srcDepth = depthMap.get(e.source) ?? 0;
      const currentTgtDepth = depthMap.get(e.target) ?? 1;
      if (srcDepth + 1 > currentTgtDepth) {
        depthMap.set(e.target, Math.min(srcDepth + 1, 3));
      }
    }
  }

  const columns = new Map<number, BlastRadiusNode[]>();
  for (const n of nodes) {
    const col = depthMap.get(n.id) ?? 0;
    const list = columns.get(col) ?? [];
    list.push(n);
    columns.set(col, list);
  }

  const colKeys = Array.from(columns.keys()).sort((a, b) => a - b);
  const colCount = Math.max(colKeys.length, 1);
  const usableWidth = SVG_W - NODE_W - 60;
  const colStep = colCount > 1 ? usableWidth / (colCount - 1) : 0;

  const result: PositionedNode[] = [];
  colKeys.forEach((colKey, colIdx) => {
    const colNodes = columns.get(colKey) ?? [];
    const x = colCount === 1 ? (SVG_W - NODE_W) / 2 : 30 + colIdx * colStep;
    const spacing = SVG_H / (colNodes.length + 1);

    colNodes.forEach((node, rowIdx) => {
      const y = Math.max(16, Math.min(SVG_H - NODE_H - 16, (rowIdx + 1) * spacing - NODE_H / 2));
      result.push({ node, x, y, width: NODE_W, height: NODE_H });
    });
  });

  return result;
}

export const BlastRadiusGraph: React.FC<BlastRadiusGraphProps> = ({ nodes, edges }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(nodes[0]?.id ?? null);
  const [viewMode, setViewMode] = useState<'topology' | 'matrix'>('topology');

  const positioned = useMemo(() => computeLayout(nodes, edges), [nodes, edges]);

  const posMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const p of positioned) {
      map.set(p.node.id, p);
    }
    return map;
  }, [positioned]);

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

  const selectedNode = selectedNodeId ? posMap.get(selectedNodeId)?.node ?? null : null;
  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter((e) => e.source === selectedNodeId || e.target === selectedNodeId);
  }, [edges, selectedNodeId]);

  const impactedCount = edges.filter((e) => e.isImpactedPath).length;

  return (
    <section className="panel graph-panel">
      <div className="panel-header">
        <div>
          <h2>Blast-Radius Dependency Topology</h2>
          <p className="panel-subtitle">
            Click any service node to inspect dependencies, RTO, and cascading DORA impact.
          </p>
        </div>

        <div className="panel-header-right">
          <span className="meta-pill">
            {nodes.length} Services • {edges.length} Links • {impactedCount} Impacted Paths
          </span>
          <div className="view-toggle" role="group" aria-label="Graph view mode">
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'topology' ? 'is-active' : ''}`}
              onClick={() => setViewMode('topology')}
            >
              Topology Map
            </button>
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'matrix' ? 'is-active' : ''}`}
              onClick={() => setViewMode('matrix')}
            >
              Dependency List
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'topology' ? (
        <div className="topology-canvas-wrap">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="topology-svg"
            role="img"
            aria-label="Service blast radius cascade diagram"
          >
            <defs>
              <marker
                id="arrow-impacted"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M 0 0 L 8 4 L 0 8 z" fill="#cf222e" />
              </marker>
              <marker
                id="arrow-standard"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M 0 0 L 8 4 L 0 8 z" fill="#8c959f" />
              </marker>
            </defs>

            {edges.map((edge, idx) => {
              const src = posMap.get(edge.source);
              const tgt = posMap.get(edge.target);
              if (!src || !tgt) return null;

              const x1 = src.x + src.width;
              const y1 = src.y + src.height / 2;
              const x2 = tgt.x;
              const y2 = tgt.y + tgt.height / 2;
              const midX = (x1 + x2) / 2;
              const pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

              const isRelatedToSelected =
                selectedNodeId && (edge.source === selectedNodeId || edge.target === selectedNodeId);

              return (
                <g key={`\$\{edge.source\}-\$\{edge.target\}-\$\{idx\}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={edge.isImpactedPath ? '#cf222e' : '#8c959f'}
                    strokeWidth={edge.isImpactedPath ? (isRelatedToSelected ? 3 : 2.2) : 1.5}
                    strokeDasharray={edge.isImpactedPath ? undefined : '5 4'}
                    markerEnd={
                      edge.isImpactedPath ? 'url(#arrow-impacted)' : 'url(#arrow-standard)'
                    }
                    opacity={selectedNodeId && !isRelatedToSelected && !edge.isImpactedPath ? 0.45 : 1}
                  />
                  <rect
                    x={midX - 42}
                    y={(y1 + y2) / 2 - 9}
                    width={84}
                    height={16}
                    rx={4}
                    fill={edge.isImpactedPath ? '#fff1f0' : '#f6f8fa'}
                    stroke={edge.isImpactedPath ? '#ffa39e' : '#d0d7de'}
                  />
                  <text
                    x={midX}
                    y={(y1 + y2) / 2 + 2}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill={edge.isImpactedPath ? '#cf222e' : '#57606a'}
                  >
                    {edge.relationship}
                  </text>
                </g>
              );
            })}

            {positioned.map(({ node, x, y, width, height }) => {
              const isSelected = node.id === selectedNodeId;
              const isImpacted = impactedNodeIds.has(node.id);
              const isCritical = node.severity === 'CRITICAL';
              const isHigh = node.severity === 'HIGH';

              const fill = isImpacted
                ? isCritical
                  ? '#fff5f5'
                  : '#fffbeb'
                : '#ffffff';
              const stroke = isSelected
                ? '#0052cc'
                : isCritical
                ? '#cf222e'
                : isHigh
                ? '#d97706'
                : '#d0d7de';

              return (
                <g
                  key={node.id}
                  transform={`translate(${x}, ${y})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    width={width}
                    height={height}
                    rx={8}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected ? 2.6 : 1.6}
                  />
                  <text x={12} y={20} fontSize="10" fontWeight="700" fill={stroke}>
                    {node.severity} • RTO {node.rtoMinutes}m
                  </text>
                  <text x={12} y={37} fontSize="12.5" fontWeight="700" fill="#1f2328">
                    {node.label.length > 29 ? `${node.label.slice(0, 27)}...` : node.label}
                  </text>
                  <text x={12} y={55} fontSize="10.5" fill="#57606a">
                    {node.category.replace('_', ' ')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="edge-matrix-grid">
          {edges.map((edge, index) => (
            <div
              key={`\$\{edge.source\}-\$\{edge.target\}-\$\{index\}`}
              className={`edge-pill-card ${edge.isImpactedPath ? 'is-impacted' : ''}`}
            >
              <div className="edge-route">
                <strong>{edge.source}</strong>
                <span>&rarr;</span>
                <strong>{edge.target}</strong>
              </div>
              <div className="edge-meta">
                <span>{edge.relationship}</span>
                <span>{edge.isImpactedPath ? 'Impacted Cascade' : 'Standard Link'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedNode && (
        <div className="node-inspector">
          <div className="inspector-header">
            <h3>
              {selectedNode.label} <code>({selectedNode.id})</code>
            </h3>
            <span className={`sev-pill sev-${selectedNode.severity.toLowerCase()}`}>
              {selectedNode.severity}
            </span>
          </div>

          <div className="inspector-stats">
            <div>
              <span className="stat-label">Category</span>
              <strong>{selectedNode.category}</strong>
            </div>
            <div>
              <span className="stat-label">Owner Team</span>
              <strong>{selectedNode.ownerTeam}</strong>
            </div>
            <div>
              <span className="stat-label">Recovery Time Objective</span>
              <strong>{selectedNode.rtoMinutes} mins</strong>
            </div>
            <div>
              <span className="stat-label">Cascade Exposure</span>
              <strong>{impactedNodeIds.has(selectedNode.id) ? 'Impacted' : 'Contained'}</strong>
            </div>
          </div>

          <div className="edge-list">
            <strong>Linked Dependencies:</strong>
            {connectedEdges.length === 0 ? (
              <span className="muted-inline">None</span>
            ) : (
              <ul>
                {connectedEdges.map((edge, idx) => (
                  <li
                    key={`${edge.source}-${edge.target}-${idx}`}
                    className={edge.isImpactedPath ? 'edge-impacted' : 'edge-normal'}
                  >
                    <code>{edge.source}</code> &rarr; <code>{edge.target}</code> ({edge.relationship})
                    {edge.isImpactedPath ? ' • Impacted Path' : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
