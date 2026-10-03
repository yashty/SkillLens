import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Layers, 
  Terminal, 
  Copy, 
  Check, 
  Award,
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export default function Projects({ filters }) {
  const [projects, setProjects] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeProject, setActiveProject] = useState(null);
  const [copiedBulletIdx, setCopiedBulletIdx] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const url = `http://localhost:5000/api/projects?role=${filters.role}`;
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(json => {
        if (active) {
          setProjects(json);
          if (json && json.length > 0) {
            setActiveProject(json[0]);
          }
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('[PROJECTS] Failed to fetch project recommendations:', err.message);
        if (active) {
          setProjects([]);
          setActiveProject(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  // Resume Bullet Points recommendations based on project
  const getResumeBullets = (projectTitle) => {
    if (filters.role === 'backend') {
      if (projectTitle.includes('E-Commerce')) {
        return [
          'Engineered a microservice-based E-Commerce backend stack in Node.js/Express, Dockerizing all services to achieve 100% environment parity across local and staging deployments.',
          'Integrated Redis cache layers (Cache-Aside pattern) and optimized PostgreSQL indexes, reducing catalog read latency by 45% under simulated load testing.',
          'Decoupled order placement workflows using Apache Kafka event streams, ensuring asynchronous data ingestion and robust partition fault tolerance.'
        ];
      } else {
        return [
          'Designed a real-time event communication server using WebSockets (Socket.io) and Node.js clusters, handling horizontally scaled concurrent client sessions.',
          'Configured Redis Pub/Sub backend adapters to synchronize messages across disparate server nodes, keeping WebSocket connectivity latency under 50ms.',
          'Developed robust unit testing coverage utilizing Jest, mocking database adapters to guarantee 85%+ testing coverage during GitHub Actions CI/CD pipelines.'
        ];
      }
    } else if (filters.role === 'frontend') {
      if (projectTitle.includes('SaaS')) {
        return [
          'Architected a highly responsive SaaS analytics client dashboard using React Server Components and TypeScript strict modes, reducing layout load-in bundle size by 40%.',
          'Configured optimized global state management using Zustand selectors, reducing component re-render loops and securing 98+ Google Lighthouse performance scoring.',
          'Designed custom animated analytics charting dashboards using optimized SVG paths and Tailwind CSS grids, enabling robust layout adaptations on mobile browsers.'
        ];
      } else {
        return [
          'Developed a client-side visual layout constructor application featuring HTML5 Canvas, implementing drag-and-drop components alignment grids.',
          'Integrated localized canvas history state management (undo/redo reducers) and cached active build configurations inside client LocalStorage.',
          'Configured automated E2E testing pipelines utilizing Playwright, simulating user interaction flows and preventing styling regressions on layout builds.'
        ];
      }
    } else {
      // Fullstack
      return [
        'Developed a full-stack collaborative workspace workspace using React and Node.js websockets, enabling concurrent real-time document modifications.',
        'Dockerized fullstack client-server services and automated remote deployments onto AWS ECS nodes using GitHub Actions CI/CD workflows.',
        'Setup relational schemas on PostgreSQL and implemented Redis memory cache models, optimizing platform transactional response speeds by 30%.'
      ];
    }
  };

  const handleCopyBullet = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIdx(index);
    setTimeout(() => setCopiedBulletIdx(null), 2000);
  };

  if (loading || !projects) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <div className="spinner" />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>Loading project guides...</h3>
      </div>
    );
  }

  if (projects.length === 0 || !activeProject) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <Cpu size={48} style={{ color: 'var(--text-muted)' }} />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>No Projects Recommended</h3>
        <p style={{ fontSize: '0.85rem' }}>No portfolio templates are seeded for this role yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Overview header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Cpu size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Job-Driven Portfolio Builder</h3>
            <p style={{ fontSize: '0.8rem' }}>Stop building generic projects. Build systems containing the exact libraries and tools hiring managers search for.</p>
          </div>
        </div>
        <span className="badge badge-primary">{filters.role} Projects</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Left column: Projects Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {projects.map((proj) => {
            const isActive = activeProject && activeProject.title === proj.title;
            return (
              <div 
                key={proj.title}
                onClick={() => {
                  setActiveProject(proj);
                  setCopiedBulletIdx(null);
                }}
                className={`glass-card interactive ${isActive ? 'pulse-glow' : ''}`}
                style={{ 
                  cursor: 'pointer',
                  border: isActive ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)',
                  background: isActive ? 'rgba(99, 102, 241, 0.08)' : 'var(--card-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  padding: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
                    {proj.demandRate}% JDs Match
                  </span>
                  {isActive && <ChevronRight size={16} className="text-gradient" />}
                </div>
                <h4 style={{ fontSize: '1rem', color: '#ffffff', marginTop: '0.25rem' }}>{proj.title}</h4>
                <p style={{ fontSize: '0.8rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {proj.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right column: Active Project Details */}
        {activeProject && (
          <div className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Title / Header */}
            <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', color: '#ffffff' }}>{activeProject.title}</h2>
                <p style={{ fontSize: '0.9rem', marginTop: '0.35rem' }}>{activeProject.description}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0 }}>
                <span className="badge badge-success" style={{ padding: '0.3rem 0.65rem' }}>
                  High Demand
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem', fontWeight: '500' }}>
                  Found in {activeProject.demandRate}% of Job Ads
                </span>
              </div>
            </div>

            {/* Required Technologies Checklist */}
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Required Technology Implementations
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
                {activeProject.requirements.map((req) => (
                  <div 
                    key={req} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      background: 'rgba(255,255,255,0.01)', 
                      border: '1px solid rgba(255,255,255,0.03)', 
                      padding: '0.5rem 0.75rem', 
                      borderRadius: '8px',
                      fontSize: '0.85rem' 
                    }}
                  >
                    <ShieldCheck size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    <span style={{ color: '#ffffff', fontWeight: '500' }}>{req}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Architecture Layout */}
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                System Architecture Flow
              </span>
              <div style={{ background: 'rgba(11, 15, 25, 0.7)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '1rem', fontFamily: 'monospace', fontSize: '0.8rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.5rem', overflowX: 'auto' }}>
                <Terminal size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <span>{activeProject.architecture}</span>
              </div>
            </div>

            {/* Resume Bullet Points */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <Sparkles size={12} className="text-gradient" />
                Resume Impact Bullet Points (Click to copy)
              </span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {getResumeBullets(activeProject.title).map((bullet, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleCopyBullet(bullet, idx)}
                    style={{ 
                      display: 'flex', 
                      gap: '0.85rem', 
                      alignItems: 'flex-start', 
                      padding: '0.75rem 1rem', 
                      background: 'rgba(255,255,255,0.01)', 
                      border: '1px solid rgba(255,255,255,0.03)', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                    className="interactive"
                  >
                    <div style={{ marginTop: '0.15rem', color: 'var(--primary)', flexShrink: 0 }}>
                      <Award size={14} />
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, paddingRight: '1.5rem' }}>
                      {bullet}
                    </span>
                    <div style={{ position: 'absolute', right: '10px', top: '10px', color: 'var(--text-muted)' }}>
                      {copiedBulletIdx === idx ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={12} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
