import React, { useState, useEffect } from 'react';
import { Building2, Sparkles, AlertTriangle, CheckSquare } from 'lucide-react';

export default function CompanyCompare({ filters, matchedSkills }) {
  const [companies, setCompanies] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const url = `http://localhost:5000/api/companies?role=${filters.role}`;
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(json => {
        if (active) {
          setCompanies(json);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('[COMPANY COMPARE] Failed to fetch target companies:', err.message);
        if (active) {
          setCompanies([]);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  // Compute actual skill match rate if resume is uploaded
  const calculateCompanyMatchRate = (companyStack) => {
    if (!matchedSkills || matchedSkills.length === 0) {
      return 0; // Return 0 if no resume uploaded yet
    }
    const matchesCount = companyStack.filter(skill => 
      matchedSkills.some(ms => ms.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(ms.toLowerCase()))
    ).length;
    return Math.round((matchesCount / companyStack.length) * 100);
  };

  if (loading || !companies) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <div className="spinner" />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>Loading target companies...</h3>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <Building2 size={48} style={{ color: 'var(--text-muted)' }} />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>No Companies Mapped</h3>
        <p style={{ fontSize: '0.85rem' }}>No employer target profiles are seeded for this role. Run migrations to populate.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Informative Header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Building2 size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>Company Stack Battles</h3>
            <p style={{ fontSize: '0.8rem' }}>Compare the core technology structures of target companies and check your profile compatibility.</p>
          </div>
        </div>
        <span className="badge badge-primary">{companies.length} Companies Listed</span>
      </div>

      {/* Grid of Companies */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {companies.map((company) => {
          const displayScore = calculateCompanyMatchRate(company.stack);
          const isHighMatch = displayScore >= 70;
          const hasResume = matchedSkills && matchedSkills.length > 0;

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
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Target Company</span>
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
                  Required Stack
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {company.stack.map(skill => {
                    const isMatched = matchedSkills && matchedSkills.some(ms => 
                      ms.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(ms.toLowerCase())
                    );
                    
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

              {/* Core Interview Focus Areas */}
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem', flex: 1 }}>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Hiring Focus Areas
                </span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {company.focus}
                </p>
              </div>

              {/* Action Button */}
              {hasResume && !isHighMatch && (
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--warning)' }}>
                  <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                  <span>Learn **{company.stack.filter(s => !matchedSkills.some(ms => ms.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(ms.toLowerCase()))).join(', ')}** to unlock.</span>
                </div>
              )}

              {hasResume && isHighMatch && (
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--success)' }}>
                  <CheckSquare size={12} style={{ flexShrink: 0 }} />
                  <span>Your profile matches this stack! Apply now.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
