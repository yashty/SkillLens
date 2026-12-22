import { Activity, Calendar, FileCheck, Link as LinkIcon } from 'lucide-react';
import { useApi, filterQuery } from '../api';
import { Loading, ErrorState, Empty } from './States';

const date = (value) => new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' });

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="glass-card animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
      <Icon size={28} style={{ color: 'var(--secondary)' }} />
      <div>
        <span className="eyebrow">{label}</span>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

export default function Dashboard({ filters }) {
  const market = useApi(`/market-data?${filterQuery(filters)}`);
  const jobs = useApi(`/jobs?role=${filters.role}`);

  if (market.error) return <ErrorState message={market.error} onRetry={market.retry} />;
  if (market.loading) return <Loading label="Loading job market data…" />;

  const { totalJobs, updatedAt, demand } = market.data;
  if (!totalJobs) {
    return (
      <Empty title="No matching job postings">
        Nothing has been collected for this combination yet. Try widening the experience or location filter.
      </Empty>
    );
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
        <Metric icon={FileCheck} label="Job postings analyzed" value={totalJobs.toLocaleString()} />
        <Metric icon={Calendar} label="Last updated" value={date(updatedAt)} />
      </div>

      <div className="split" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="glass-card animate-fade-in">
          <h3>Current market demand</h3>
          <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Share of matching postings that mention each skill.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {demand.map((skill) => (
              <div key={skill.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                  <span><strong>{skill.name}</strong> <small className="eyebrow">{skill.category}</small></span>
                  <strong style={{ color: 'var(--primary)' }}>{skill.percentage}%</strong>
                </div>
                <div className="bar"><div style={{ width: `${skill.percentage}%` }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card animate-fade-in">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Activity size={18} style={{ color: 'var(--success)' }} />
            Recently collected postings
          </h3>
          {jobs.error && <p>{jobs.error}</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {jobs.data?.map((job) => (
              <div key={job.id} className="list-item">
                <strong>{job.company}</strong>
                <span>{job.title}</span>
                {job.roleInferred && <small className="eyebrow">Role inferred from description</small>}
                <a href={job.url} target="_blank" rel="noopener noreferrer">
                  <LinkIcon size={10} /> View original posting
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
