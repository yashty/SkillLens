import { useState } from 'react';
import { 
  Cpu, 
  Terminal, 
  Copy, 
  Check, 
  Award,
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useApi } from '../api';
import { Loading, ErrorState, Empty } from './States';

export default function Projects({ filters }) {
  const { data: projects, error, loading, retry } = useApi(`/projects?role=${filters.role}`);
  const [selectedTitle, setSelectedTitle] = useState(null);
  const [copiedBulletIdx, setCopiedBulletIdx] = useState(null);
  const activeProject = projects?.find((p) => p.title === selectedTitle) ?? projects?.[0];

  // Templates only: the reader fills in what they actually built and measured.
  const getResumeBullets = (project) => [
    `Built ${project.title} using [the technologies you actually used].`,
    'Designed [component] to solve [problem], improving [metric you measured] from [before] to [after].',
    'Tested and deployed it with [tools], covering [what you verified].',
  ];

  const handleCopyBullet = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIdx(index);
    setTimeout(() => setCopiedBulletIdx(null), 2000);
  };

  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (loading) return <Loading label="Loading project ideas…" />;
  if (!activeProject) return <Empty title="No projects yet">No project ideas are loaded for this role.</Empty>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Overview header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Cpu size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Portfolio project ideas</h3>
            <p style={{ fontSize: '0.8rem' }}>Hand-written project ideas that exercise commonly requested tools.</p>
          </div>
        </div>
        <span className="badge badge-primary">{filters.role} Projects</span>
      </div>

      <div className="split" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Left column: Projects Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {projects.map((proj) => {
            const isActive = activeProject && activeProject.title === proj.title;
            return (
              <div 
                key={proj.title}
                onClick={() => {
                  setSelectedTitle(proj.title);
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
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Curated idea</span>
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
            </div>

            {/* Required Technologies Checklist */}
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Suggested technologies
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
                Resume bullet templates (click to copy, then fill in your own facts)
              </span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {getResumeBullets(activeProject).map((bullet, idx) => (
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
