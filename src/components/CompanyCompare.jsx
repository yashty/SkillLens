import { Building2, AlertTriangle, CheckSquare } from 'lucide-react';
import { useApi, filterQuery } from '../api';
import { Loading, ErrorState, Empty } from './States';

export default function CompanyCompare({ filters, analysis }) {
  const { data: companies, error, loading, retry } = useApi(`/companies?${filterQuery(filters)}`);
  const matchedSkills = analysis?.matchedSkills ?? [];

  const has = (skill) => matchedSkills.includes(skill);
  const calculateCompanyMatchRate = (stack) =>
    stack.length ? Math.round((stack.filter(has).length / stack.length) * 100) : 0;

  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (loading) return <Loading label="Loading companies…" />;
  if (companies.length === 0) {
    return <Empty title="No companies yet">No collected postings match this filter.</Empty>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Informative Header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Building2 size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Company stack comparison</h3>
            <p style={{ fontSize: '0.8rem' }}>Skills each company mentions most in its collected postings, compared with your resume.</p>
          </div>
        </div>
        <span className="badge badge-primary">{companies.length} Companies Listed</span>
      </div>

      {/* Grid of Companies */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '1.5rem' }}>
        {companies.map((company) => {
          const displayScore = calculateCompanyMatchRate(company.stack);
          const isHighMatch = displayScore >= 70;
          const hasResume = Boolean(analysis);

          return (
            <div 
              key={company.name} 
              className="glass-card interactive animate-fade-in"
              style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem' }}
            >
              {/* Header: Name and Match percentage */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>{company.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{company.openings} matching posting{company.openings === 1 ? '' : 's'}</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <div style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: '800', 
                    color: isHighMatch ? 'var(--success)' : 'var(--warning)',
                    background: isHighMatch ? 'var(--success-glow)' : 'var(--warning-glow)',
                    border: `1px solid ${isHighMatch ? 'var(--success)' : 'var(--warning)'}`,
                    padding: '0.2rem 0.5rem',
                    borderRadius: '8px'
                  }}>
                    {displayScore}%
                  </div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {hasResume ? 'Your Match' : 'No Resume'}
                  </span>
                </div>
              </div>

              {/* Core Stack Required */}
              <div>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Most mentioned skills
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {company.stack.map(skill => {
                    const isMatched = has(skill);
                    
                    return (
                      <span 
                        key={skill}
                        className={`badge ${isMatched ? 'badge-success' : 'badge-primary'}`}
                        style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                      >
                        {skill} {isMatched && '✓'}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Action Button */}
              {hasResume && !isHighMatch && (
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--warning)' }}>
                  <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                  <span>Not on your resume: <strong>{company.stack.filter((skill) => !has(skill)).join(', ')}</strong></span>
                </div>
              )}

              {hasResume && isHighMatch && (
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--success)' }}>
                  <CheckSquare size={12} style={{ flexShrink: 0 }} />
                  <span>Your resume covers most of this stack.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
