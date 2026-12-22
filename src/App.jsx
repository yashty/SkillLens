import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SkillGraph from './components/SkillGraph';
import ResumeAnalyzer from './components/ResumeAnalyzer';
import Roadmap from './components/Roadmap';
import Projects from './components/Projects';
import InterviewPrep from './components/InterviewPrep';
import CompanyCompare from './components/CompanyCompare';
import CareerAdvisor from './components/CareerAdvisor';
import Onboarding from './components/Onboarding';
import ErrorBoundary from './components/ErrorBoundary';
import FilterSelect from './components/FilterSelect';
import { ROLES, EXPERIENCE, LOCATIONS, DEFAULT_FILTERS, validFilters } from './filters';
import { useStoredState } from './storage';
import './App.css';
import Privacy from './components/Privacy';
import { useSyncExternalStore } from 'react';

const TABS = {
  dashboard: Dashboard,
  skillgraph: SkillGraph,
  resume: ResumeAnalyzer,
  roadmap: Roadmap,
  projects: Projects,
  interview: InterviewPrep,
  compare: CompanyCompare,
  advisor: CareerAdvisor,
};

const onHashChange = (notify) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

export default function App() {
  const hash = useSyncExternalStore(onHashChange, () => window.location.hash);
  // Separate component, so that leaving the page re-reads storage the visitor may have cleared.
  return hash === '#privacy' ? <Privacy /> : <Main />;
}

function Main() {
  const [activeTab, setActiveTab] = useStoredState('skilllens_tab', 'dashboard', (t) => t in TABS);
  const [onboarded, setOnboarded] = useStoredState('skilllens_onboarded_v2', false);
  const [filters, setFilters] = useStoredState('skilllens_filters_v2', DEFAULT_FILTERS, validFilters);
  const [resumeText, setResumeText] = useStoredState('skilllens_resume', '', (v) => typeof v === 'string');
  // The analysis remembers the role it was run for, so it is never applied to another one.
  const [analysis, setAnalysis] = useStoredState('skilllens_analysis', null, (a) => Array.isArray(a?.missingSkills));

  if (!onboarded) {
    return (
      <Onboarding
        initial={filters}
        onComplete={(chosen) => {
          setFilters(chosen);
          setOnboarded(true);
          setActiveTab('dashboard');
        }}
      />
    );
  }

  const Tab = TABS[activeTab];
  const setFilter = (key) => (value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onResetOnboarding={() => setOnboarded(false)} />

      <main className="main-content">
        <header className="content-header">
          <div>
            <span className="badge badge-primary">SkillLens</span>
            <h1 style={{ marginTop: '0.25rem' }}>Learn what companies actually hire for.</h1>
          </div>
          <div className="global-filters glass-card">
            <FilterSelect label="Role" value={filters.role} options={ROLES} onChange={setFilter('role')} />
            <FilterSelect label="Experience" value={filters.experience} options={EXPERIENCE} onChange={setFilter('experience')} />
            <FilterSelect label="Location" value={filters.location} options={LOCATIONS} onChange={setFilter('location')} />
          </div>
        </header>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <ErrorBoundary key={activeTab}>
            <Tab
              filters={filters}
              resumeText={resumeText}
              setResumeText={setResumeText}
              analysis={analysis?.role === filters.role ? analysis : null}
              setAnalysis={setAnalysis}
            />
          </ErrorBoundary>
        </section>

        <footer className="page-footer"><a href="#privacy">Privacy</a></footer>
      </main>
    </div>
  );
}
