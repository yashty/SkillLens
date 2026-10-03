import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Layers, 
  FileCheck,
  Zap,
  Globe,
  Activity,
  Link as LinkIcon
} from 'lucide-react';

export default function Dashboard({ filters }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [auditJobs, setAuditJobs] = useState([]);
  const [dbStatus, setDbStatus] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const url = `http://localhost:5000/api/market-data?role=${filters.role}&experience=${filters.experience}&location=${filters.location}`;
    
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(json => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('[DASHBOARD] Offline/API error:', err.message);
        if (active) {
          setData({
            totalJDs: 0,
            demand: [],
            trends: { rising: [], declining: [] },
            salary: { base: 0, currency: '', suffix: '', skillPremiums: [] }
          });
          setLoading(false);
        }
      });

    // Fetch live jobs audit log
    fetch(`http://localhost:5000/api/jobs?role=${filters.role}`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(json => {
        if (active) setAuditJobs(json);
      })
      .catch(err => console.warn('[DASHBOARD] Failed to load jobs audit:', err.message));

    // Fetch live DB status
    fetch('http://localhost:5000/api/db-status')
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(json => {
        if (active) setDbStatus(json);
      })
      .catch(err => console.warn('[DASHBOARD] Failed to load db status:', err.message));

    return () => {
      active = false;
    };
  }, [filters]);

  if (loading || !data) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
        <div className="spinner" />
        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>Aggregating Job Market Insights...</h3>
        <p style={{ fontSize: '0.85rem' }}>Parsing active job descriptions from our PostgreSQL database.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Metric Highlights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        
        <div className="glass-card interactive animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '0.85rem', background: 'rgba(99, 102, 241, 0.12)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: '12px' }}>
            <FileCheck size={28} className="text-gradient" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Job Ads Scanned
            </span>
            <h2 style={{ fontSize: '2rem', marginTop: '0.1rem', fontWeight: '800' }}>
              {data.totalJDs.toLocaleString()}
            </h2>
          </div>
        </div>

        <div className="glass-card interactive animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', animationDelay: '0.1s' }}>
          <div style={{ padding: '0.85rem', background: 'rgba(139, 92, 246, 0.12)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: '12px' }}>
            <DollarSign size={28} style={{ color: 'var(--secondary)' }} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Base Average Salary
            </span>
            <h2 style={{ fontSize: '2rem', marginTop: '0.1rem', fontWeight: '800' }}>
              {data.salary.currency}{typeof data.salary.base === 'number' ? data.salary.base.toLocaleString() : data.salary.base}{data.salary.suffix}
            </h2>
          </div>
        </div>

        <div className="glass-card interactive animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', animationDelay: '0.2s' }}>
          <div style={{ padding: '0.85rem', background: 'rgba(6, 182, 212, 0.12)', border: '1px solid rgba(6, 182, 212, 0.25)', borderRadius: '12px' }}>
            <Zap size={28} style={{ color: 'var(--info)' }} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Hiring Priority
            </span>
            <h2 style={{ fontSize: '2rem', marginTop: '0.1rem', fontWeight: '800', color: 'var(--success)' }}>
              HIGH
            </h2>
          </div>
        </div>

      </div>

      {/* Main Grid: Demand vs Trends/Salary */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Market Demand Skill Bars */}
        <div className="glass-card animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
            <div>
              <h3>Current Market Demand</h3>
              <p style={{ fontSize: '0.85rem', marginTop: '0.15rem' }}>Frequency of technology requirements in active developer roles.</p>
            </div>
            <span className="badge badge-primary">{filters.role}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {data.demand.map((skill, index) => (
              <div key={skill.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ color: '#ffffff' }}>{skill.name}</strong>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.03)', padding: '0.1rem 0.35rem', borderRadius: '4px' }}>
                      {skill.category}
                    </span>
                  </div>
                  <strong style={{ color: 'var(--primary)' }}>{skill.percentage}%</strong>
                </div>
                {/* Progress bar container */}
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      height: '100%', 
                      width: `${skill.percentage}%`,
                      background: `linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)`,
                      borderRadius: '9999px',
                      boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)',
                      transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar analytics columns: Trends & Salary premiums */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Trending Board */}
          <div className="glass-card animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
              Trending Skills (30d)
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Rising */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Rising Fast
                </span>
                {data.trends.rising.map((trend) => (
                  <div key={trend.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.9rem', color: '#ffffff', fontWeight: '500' }}>{trend.name}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.1rem' }}>
                      ↑ {trend.change}
                    </span>
                  </div>
                ))}
              </div>

              {/* Declining */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Cooling Down
                </span>
                {data.trends.declining.map((trend) => (
                  <div key={trend.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(239, 68, 68, 0.03)', border: '1px solid rgba(239, 68, 68, 0.1)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{trend.name}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.1rem' }}>
                      ↓ {trend.change}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Premiums */}
          <div className="glass-card animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} style={{ color: 'var(--secondary)' }} />
              Skill Premiums
            </h3>
            <p style={{ fontSize: '0.8rem', marginBottom: '1.25rem' }}>
              Estimated average salary increase when adding these key skills:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {data.salary.skillPremiums.map((prem) => (
                <div key={prem.skill} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.85rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '500', color: '#ffffff' }}>{prem.skill}</span>
                  <span className="badge badge-success" style={{ padding: '0.15rem 0.5rem' }}>
                    {prem.boost}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Data Provenance & Verification */}
          <div className="glass-card animate-fade-in" style={{ animationDelay: '0.6s', border: '1px solid rgba(16, 185, 129, 0.25)', boxShadow: '0 8px 32px 0 rgba(16, 185, 129, 0.05)' }}>
            <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={18} style={{ color: 'var(--success)' }} />
              Live Ingestion Audit
            </h3>
            <p style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
              Verify live PostgreSQL & Redis socket connections and parsed job provenance:
            </p>

            {/* Connection ports badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span className={`badge ${dbStatus?.postgres === 'connected' ? 'badge-success' : 'badge-danger'}`} style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                <span className="status-dot animate-pulse" style={{ width: '6px', height: '6px', backgroundColor: dbStatus?.postgres === 'connected' ? 'var(--success)' : 'var(--danger)', boxShadow: `0 0 6px ${dbStatus?.postgres === 'connected' ? 'var(--success)' : 'var(--danger)'}` }} />
                Postgres: {dbStatus?.postgresPort || 5435}
              </span>
              <span className={`badge ${dbStatus?.redis === 'connected' ? 'badge-success' : 'badge-danger'}`} style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                <span className="status-dot animate-pulse" style={{ width: '6px', height: '6px', backgroundColor: dbStatus?.redis === 'connected' ? 'var(--success)' : 'var(--danger)', boxShadow: `0 0 6px ${dbStatus?.redis === 'connected' ? 'var(--success)' : 'var(--danger)'}` }} />
                Redis: 6379
              </span>
            </div>

            {/* Audit List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Recently Ingested JDs
              </span>
              {auditJobs.length === 0 ? (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No live parsed jobs in database. Run scraper.</span>
              ) : (
                auditJobs.map((job) => (
                  <div key={job.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.65rem 0.85rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: '#ffffff', fontWeight: '600' }}>{job.company}</span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>ID: #{job.id}</span>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{job.title}</span>
                    <a 
                      href={job.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-gradient" 
                      style={{ fontSize: '0.75rem', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem', width: 'fit-content' }}
                    >
                      <LinkIcon size={10} />
                      Verify Original ATS post 🔗
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
