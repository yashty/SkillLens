import React from 'react';
import { 
  LayoutDashboard, 
  Network, 
  FileText, 
  Compass, 
  Cpu, 
  HelpCircle, 
  Building2, 
  Bot,
  TrendingUp,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { useApi } from '../api';

export default function Sidebar({ activeTab, setActiveTab, onResetOnboarding }) {
  const menuItems = [
    { id: 'dashboard', label: 'Market Dashboard', icon: LayoutDashboard },
    { id: 'skillgraph', label: 'Skill Graph', icon: Network },
    { id: 'resume', label: 'Resume Analyzer', icon: FileText },
    { id: 'roadmap', label: 'Learning Roadmap', icon: Compass },
    { id: 'projects', label: 'Project Recommender', icon: Cpu },
    { id: 'interview', label: 'Interview Prep', icon: HelpCircle },
    { id: 'compare', label: 'Company Battle', icon: Building2 },
    { id: 'advisor', label: 'AI Career Advisor', icon: Bot },
  ];

  const status = useApi('/status');
  const last = status.data?.lastIngestedAt;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-icon">🎯</div>
        <div className="brand-text">
          <h2>SkillLens</h2>
          <span className="tagline">Job Market Intelligence</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} className="nav-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="status-header">
          <div className="status-dot" style={status.error ? { background: 'var(--danger)', boxShadow: 'none' } : undefined} />
          <span>{status.error ? 'Server unreachable' : status.loading ? 'Connecting…' : 'Connected'}</span>
        </div>
        <div className="stat-row">
          <TrendingUp size={12} />
          <span>Postings: <strong>{status.data?.totalJobs ?? '—'}</strong></span>
        </div>
        <div className="stat-row">
          <Calendar size={12} />
          <span>Updated: <strong>{last ? new Date(last).toLocaleDateString() : '—'}</strong></span>
        </div>
        <button 
          onClick={onResetOnboarding}
          className="btn btn-secondary" 
          style={{ width: '100%', padding: '0.5rem', fontSize: '0.75rem', marginTop: '0.5rem', display: 'flex', gap: '0.35rem', alignItems: 'center', justifyContent: 'center' }}
        >
          <RotateCcw size={12} />
          <span>Change profile</span>
        </button>
      </div>
    </aside>
  );
}
