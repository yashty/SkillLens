import { useState } from 'react';
import { Info, HelpCircle, Network, Link as LinkIcon } from 'lucide-react';
import { useApi, filterQuery } from '../api';
import { Loading, ErrorState, Empty } from './States';

export default function SkillGraph({ filters }) {
  const { data, error, loading, retry } = useApi(`/skills-graph?${filterQuery(filters)}`);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (loading) return <Loading label="Mapping skill connections…" />;

  const { nodes, links } = data;
  if (nodes.length === 0) {
    return <Empty title="No skills to map">No collected postings match this filter.</Empty>;
  }
  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const COLORS = {
    Runtime: '#10b981', Languages: '#10b981', Frameworks: '#6366f1', 'UI Frameworks': '#6366f1',
    Databases: '#3b82f6', DevOps: '#f59e0b', Messaging: '#8b5cf6', Cloud: '#06b6d4',
  };
  const getGroupColor = (category) => {
    const base = COLORS[category] ?? '#9ca3af';
    return { base, glow: `${base}66` };
  };

  // Find related nodes
  const getConnectedNodes = (nodeId) => {
    const connected = [];
    links.forEach(l => {
      if (l.source === nodeId) connected.push(l.target);
      if (l.target === nodeId) connected.push(l.source);
    });
    return connected;
  };

  const isConnected = (id1, id2) => {
    return links.some(l => 
      (l.source === id1 && l.target === id2) || 
      (l.source === id2 && l.target === id1)
    );
  };

  const activeNodeId = hoveredNodeId || (selectedNode ? selectedNode.id : null);
  const connectedNodeIds = activeNodeId ? getConnectedNodes(activeNodeId) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Network size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Interactive Skill Graph</h3>
            <p style={{ fontSize: '0.8rem' }}>Skills linked here often appear together in the same job postings.</p>
          </div>
        </div>
        <div className="badge badge-primary" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <HelpCircle size={12} /> Hover nodes to highlight paths
        </div>
      </div>

      <div className="split" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2rem' }}>
        
        {/* SVG Graph Panel */}
        <div className="glass-card animate-fade-in" style={{ overflow: 'hidden', padding: 0, position: 'relative', height: '520px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 700 500" 
            style={{ userSelect: 'none', background: 'radial-gradient(circle at 50% 50%, rgba(22, 30, 49, 0.4) 0%, rgba(11, 15, 25, 0.8) 100%)' }}
          >
            {/* Defs for gradients & shadow filters */}
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Link lines */}
            {links.map((link, idx) => {
              const fromNode = nodes.find(n => n.id === link.source);
              const toNode = nodes.find(n => n.id === link.target);
              
              if (!fromNode || !toNode) return null;

              // Check if link is active
              const isActive = activeNodeId && (link.source === activeNodeId || link.target === activeNodeId);
              const isDimmed = activeNodeId && !isActive;

              return (
                <line
                  key={`${link.source}-${link.target}-${idx}`}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isActive ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)'}
                  strokeWidth={isActive ? 2.5 : 1.5}
                  strokeDasharray={isActive ? 'none' : '4 4'}
                  opacity={isDimmed ? 0.25 : 1}
                  style={{ transition: 'all 0.3s ease' }}
                />
              );
            })}

            {/* Glowing lines for active links */}
            {links.map((link, idx) => {
              if (!activeNodeId) return null;
              if (link.source !== activeNodeId && link.target !== activeNodeId) return null;

              const fromNode = nodes.find(n => n.id === link.source);
              const toNode = nodes.find(n => n.id === link.target);
              if (!fromNode || !toNode) return null;

              return (
                <line
                  key={`glow-${link.source}-${link.target}-${idx}`}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke="var(--secondary)"
                  strokeWidth={5}
                  opacity={0.3}
                  filter="url(#glow)"
                  style={{ transition: 'all 0.3s ease' }}
                />
              );
            })}

            {/* Node circles */}
            {nodes.map((node) => {
              const colors = getGroupColor(node.category);
              const isSelected = selectedNode && selectedNode.id === node.id;
              const isHovered = hoveredNodeId === node.id;
              const isActive = activeNodeId === node.id || connectedNodeIds.includes(node.id);
              const isDimmed = activeNodeId && !isActive;

              return (
                <g 
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onClick={() => setSelectedId(node.id)}
                >
                  {/* Outer glow ring when active/selected */}
                  {(isSelected || isHovered) && (
                    <circle
                      r={24}
                      fill="none"
                      stroke={colors.base}
                      strokeWidth={2}
                      opacity={0.5}
                      filter="url(#glow)"
                    />
                  )}
                  
                  {/* Outer thin ring */}
                  <circle
                    r={isSelected ? 18 : 15}
                    fill="var(--bg-secondary)"
                    stroke={isSelected || isHovered ? colors.base : 'rgba(255, 255, 255, 0.2)'}
                    strokeWidth={isSelected ? 3 : 1.5}
                    opacity={isDimmed ? 0.4 : 1}
                    style={{ transition: 'all 0.3s ease' }}
                  />

                  {/* Inner color dot */}
                  <circle
                    r={isSelected ? 10 : 8}
                    fill={colors.base}
                    opacity={isDimmed ? 0.4 : 1}
                    style={{ transition: 'all 0.3s ease' }}
                  />

                  {/* Text Label */}
                  <text
                    y={32}
                    textAnchor="middle"
                    fill={isSelected || isHovered ? '#ffffff' : 'var(--text-secondary)'}
                    fontSize={12}
                    fontWeight={isSelected || isHovered ? '700' : '500'}
                    opacity={isDimmed ? 0.3 : 1}
                    style={{ transition: 'all 0.3s ease' }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Node Inspection Sidebar Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {selectedNode ? (
            <div className="glass-card animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem', marginBottom: '0.35rem' }}>
                    {selectedNode.category}
                  </span>
                  <h2 style={{ fontSize: '1.6rem', color: '#ffffff' }}>{selectedNode.label}</h2>
                </div>
                <div style={{ 
                  width: '45px', 
                  height: '45px', 
                  borderRadius: '10px', 
                  background: getGroupColor(selectedNode.category).glow, 
                  border: `1px solid ${getGroupColor(selectedNode.category).base}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.2rem',
                  color: getGroupColor(selectedNode.category).base
                }}>
                  {selectedNode.percentage}%
                </div>
              </div>

              <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                  SKILL PROFILE
                </span>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{selectedNode.category}</p>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  MARKET DEMAND INSIGHT
                </span>
                <div className="glass-card" style={{ padding: '0.85rem 1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                    <span>Hiring Frequency</span>
                    <strong style={{ color: 'var(--success)' }}>
                      {selectedNode.percentage}% of postings
                    </strong>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ 
                      height: '100%', 
                      width: `${selectedNode.percentage}%`,
                      background: getGroupColor(selectedNode.category).base,
                      borderRadius: '9999px'
                    }} />
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  OFTEN REQUESTED TOGETHER
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {nodes
                    .filter(n => isConnected(n.id, selectedNode.id))
                    .map(node => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedId(node.id)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <LinkIcon size={12} style={{ color: getGroupColor(node.category).base }} />
                        <span>{node.label}</span>
                      </button>
                    ))}
                  {nodes.filter(n => isConnected(n.id, selectedNode.id)).length === 0 && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No direct connections found.</span>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="glass-card animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
              <Info size={40} className="text-gradient" style={{ marginBottom: '1rem' }} />
              <h3>Select a Node</h3>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Click on any technology node in the graph map to inspect its full relationship hierarchy and hiring details.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
