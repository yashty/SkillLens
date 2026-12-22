import { useState } from 'react';
import { ArrowRight, Cpu, Database, Sparkles } from 'lucide-react';
import FilterSelect from './FilterSelect';
import { EXPERIENCE, LOCATIONS } from '../filters';

const CHOICES = [
  ['backend', 'Backend', Database],
  ['frontend', 'Frontend', Cpu],
  ['fullstack', 'Fullstack', Sparkles],
];

export default function Onboarding({ initial, onComplete }) {
  const [filters, setFilters] = useState(initial);
  const set = (key) => (value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="app-container onboarding">
      <div className="glass-card animate-fade-in onboarding-card">
        <div style={{ textAlign: 'center' }}>
          <h1>Welcome to <span className="text-gradient">SkillLens</span></h1>
          <p>Learn what companies actually hire for, based on the job postings we collect.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onComplete(filters);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
        >
          <fieldset className="role-grid">
            <legend>Choose target role</legend>
            {CHOICES.map(([value, label, Icon]) => (
              <button
                type="button"
                key={value}
                aria-pressed={filters.role === value}
                className={`role-choice ${filters.role === value ? 'selected' : ''}`}
                onClick={() => set('role')(value)}
              >
                <Icon size={24} />
                <span>{label}</span>
              </button>
            ))}
          </fieldset>

          <div className="split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <FilterSelect label="Experience" value={filters.experience} options={EXPERIENCE} onChange={set('experience')} />
            <FilterSelect label="Location" value={filters.location} options={LOCATIONS} onChange={set('location')} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>
            <span>Show market insights</span>
            <ArrowRight size={18} />
          </button>
          <p className="page-footer"><a href="#privacy">Privacy</a></p>
        </form>
      </div>
    </div>
  );
}
