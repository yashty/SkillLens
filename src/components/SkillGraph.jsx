import React, { useState, useEffect } from 'react';
import { Info, HelpCircle, Network, Link as LinkIcon } from 'lucide-react';

export default function SkillGraph({ filters }) {
  const [graphData, setGraphData] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const graphUrl = `http://localhost:5000/api/skills-graph?role=${filters.role}`;
    const marketUrl = `http://localhost:5000/api/market-data?role=${filters.role}&experience=${filters.experience}&location=${filters.location}`;

    Promise.all([
      fetch(graphUrl).then(res => { if (!res.ok) throw new Error(); return res.json(); }),
      fetch(marketUrl).then(res => { if (!res.ok) throw new Error(); return res.json(); })
    ])
      .then(([graph, market]) => {
        if (active) {
          setGraphData(graph);
          setMarketData(market);
          if (graph.nodes && graph.nodes.length > 0) {
            setSelectedNode(graph.nodes[0]);
          }
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('[SKILLGRAPH] API error:', err.message);
        if (active) {
          const emptyGraph = { nodes: [], links: [] };
          setGraphData(emptyGraph);
          setMarketData({ totalJDs: 0, demand: [] });
          setSelectedNode(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  if (loading || !graphData || !marketData) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <div className="spinner" />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>Mapping Technology Connections...</h3>
        <p style={{ fontSize: '0.85rem' }}>Extracting skill dependencies from active job requirements.</p>
      </div>
    );
  }

  const { nodes, links } = graphData;

  if (!nodes || nodes.length === 0) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center', minHeight: '400px' }}>
        <Network size={48} style={{ color: 'var(--text-muted)' }} />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>No Skill Relationships Mapped</h3>
        <p style={{ fontSize: '0.85rem', maxWidth: '400px' }}>
          No database records are seeded for this role yet. Run the scraping worker to parse job ads.
        </p>
      </div>
    );
  }

  // Group colors map (premium HSL palettes)
  const getGroupColor = (group) => {
    switch (group) {
      case 'runtime': return { base: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' }; // Green
      case 'framework': return { base: '#6366f1', glow: 'rgba(99, 102, 241, 0.4)' }; // Indigo
      case 'database': return { base: '#3b82f6', glow: 'rgba(59, 130, 246, 0.4)' }; // Blue
      case 'caching': return { base: '#ec4899', glow: 'rgba(236, 72, 153, 0.4)' }; // Pink
      case 'devops': return { base: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' }; // Orange
      case 'messaging': return { base: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)' }; // Violet
      case 'cloud': return { base: '#06b6d4', glow: 'rgba(6, 182, 212, 0.4)' }; // Cyan
      case 'ui': return { base: '#6366f1', glow: 'rgba(99, 102, 241, 0.4)' };
      case 'language': return { base: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' };
      case 'styling': return { base: '#06b6d4', glow: 'rgba(6, 182, 212, 0.4)' };
      case 'state': return { base: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)' };
      case 'tool': return { base: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' };
      case 'testing': return { base: '#ec4899', glow: 'rgba(236, 72, 153, 0.4)' };
      default: return { base: '#9ca3af', glow: 'rgba(156, 163, 175, 0.4)' };
    }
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

  // Match percentage helper from current market demand data
  const getSkillDemandPercentage = (skillLabel) => {
    const match = marketData.demand.find(d => d.name.toLowerCase().includes(skillLabel.toLowerCase()));
    return match ? match.percentage : 'N/A';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Network size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Interactive Skill Graph</h3>
            <p style={{ fontSize: '0.8rem' }}>Visualize how skills depend on and connect to each other in the current hiring ecosystem.</p>
          </div>
        </div>
        <div className="badge badge-primary" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <HelpCircle size={12} /> Hover nodes to highlight paths
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2rem' }}>
        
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
              const colors = getGroupColor(node.group);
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
                  onClick={() => setSelectedNode(node)}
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
                    {selectedNode.group}
                  </span>
                  <h2 style={{ fontSize: '1.6rem', color: '#ffffff' }}>{selectedNode.label}</h2>
                </div>
                <div style={{ 
                  width: '45px', 
                  height: '45px', 
                  borderRadius: '10px', 
                  background: getGroupColor(selectedNode.group).glow, 
                  border: `1px solid ${getGroupColor(selectedNode.group).base}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.2rem',
                  color: getGroupColor(selectedNode.group).base
                }}>
                  {getSkillDemandPercentage(selectedNode.label)}%
                </div>
              </div>

              <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                  SKILL PROFILE
                </span>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{selectedNode.desc}</p>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  MARKET DEMAND INSIGHT
                </span>
                <div className="glass-card" style={{ padding: '0.85rem 1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                    <span>Hiring Frequency</span>
                    <strong style={{ color: 'var(--success)' }}>
                      {getSkillDemandPercentage(selectedNode.label)}% of target JDs
                    </strong>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ 
                      height: '100%', 
                      width: `${getSkillDemandPercentage(selectedNode.label) !== 'N/A' ? getSkillDemandPercentage(selectedNode.label) : 0}%`,
                      background: getGroupColor(selectedNode.group).base,
                      borderRadius: '9999px'
                    }} />
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  LINKED TECH DEPENDENCIES
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {nodes
                    .filter(n => isConnected(n.id, selectedNode.id))
                    .map(node => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedNode(node)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <LinkIcon size={12} style={{ color: getGroupColor(node.group).base }} />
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
