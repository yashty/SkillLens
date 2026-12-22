import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle, Award } from 'lucide-react';
import { useApi } from '../api';
import { Loading, ErrorState, Empty } from './States';

export default function InterviewPrep({ filters }) {
  const { data: questions, error, loading, retry } = useApi(`/questions?role=${filters.role}`);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleQuestion = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (loading) return <Loading label="Loading interview questions…" />;
  if (questions.length === 0) return <Empty title="No questions yet">No questions are loaded for this role.</Empty>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Informative Header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <HelpCircle size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Question bank</h3>
            <p style={{ fontSize: '0.8rem' }}>Curated practice questions for this role.</p>
          </div>
        </div>
        <span className="badge badge-primary">{filters.role} Questions</span>
      </div>
 
      <div className="split" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Expandable Questions Accordion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {questions.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div 
                key={index} 
                className="glass-card" 
                style={{ 
                  padding: 0,
                  border: isExpanded ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)',
                  background: 'var(--card-bg)',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden'
                }}
              >
                {/* Header */}
                <div 
                  onClick={() => toggleQuestion(index)}
                  style={{ 
                    padding: '1.25rem 1.5rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <span style={{ 
                      fontSize: '0.9rem', 
                      fontWeight: '700', 
                      color: 'var(--primary)',
                      marginTop: '0.15rem' 
                    }}>
                      Q{index + 1}.
                    </span>
                    <h4 style={{ fontSize: '1rem', color: '#ffffff', lineHeight: 1.4 }}>
                      {item.q}
                    </h4>
                  </div>
                  {isExpanded ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
                </div>

                {/* Body Answer */}
                {isExpanded && (
                  <div style={{ 
                    padding: '1.25rem 1.5rem', 
                    borderTop: '1px solid rgba(255,255,255,0.03)',
                    background: 'rgba(255,255,255,0.01)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Suggested answer
                    </span>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {item.a}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.08)', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-primary)', marginTop: '0.5rem' }}>
                      <CheckCircle size={12} style={{ color: 'var(--primary)' }} />
                      <span>💡 Say it in your own words and add an example from your work.</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Tips & Guidelines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} style={{ color: 'var(--secondary)' }} />
              Interview Strategy
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)', fontWeight: '700' }}>1.</span>
                <p><strong>Database indexing:</strong> Be prepared to explain B-Trees and execution diagnostics using `EXPLAIN ANALYZE`.</p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)', fontWeight: '700' }}>2.</span>
                <p><strong>System Scaling:</strong> When explaining caching, detail Cache-Aside logic and Redis storage limits. Do not just say "it makes DB fast."</p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)', fontWeight: '700' }}>3.</span>
                <p><strong>Event Processing:</strong> Explain offset checkpoints and why Kafka partitions scale consumers.</p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
