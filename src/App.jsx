import React, { useState, useEffect } from 'react';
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
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('skilllens_activeTab') || 'dashboard';
  });

  const [onboarded, setOnboarded] = useState(() => {
    return localStorage.getItem('skilllens_onboarded') === 'true';
  });
  
  // Job filters
  const [filters, setFilters] = useState(() => {
    const saved = localStorage.getItem('skilllens_filters');
    return saved ? JSON.parse(saved) : { role: 'backend', experience: '1', location: 'India' };
  });

  // Resume states
  const [resumeText, setResumeText] = useState(() => {
    return localStorage.getItem('skilllens_resumeText') || '';
  });
  const [analyzed, setAnalyzed] = useState(() => {
    return localStorage.getItem('skilllens_analyzed') === 'true';
  });
  const [matchedSkills, setMatchedSkills] = useState(() => {
    const saved = localStorage.getItem('skilllens_matchedSkills');
    return saved ? JSON.parse(saved) : [];
  });
  const [missingSkills, setMissingSkills] = useState(() => {
    const saved = localStorage.getItem('skilllens_missingSkills');
    return saved ? JSON.parse(saved) : [];
  });
  const [score, setScore] = useState(() => {
    const saved = localStorage.getItem('skilllens_score');
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  // Sync state modifications to LocalStorage
  useEffect(() => {
    localStorage.setItem('skilllens_activeTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('skilllens_filters', JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    localStorage.setItem('skilllens_resumeText', resumeText);
  }, [resumeText]);

  useEffect(() => {
    localStorage.setItem('skilllens_analyzed', analyzed);
  }, [analyzed]);

  useEffect(() => {
    localStorage.setItem('skilllens_matchedSkills', JSON.stringify(matchedSkills));
  }, [matchedSkills]);

  useEffect(() => {
    localStorage.setItem('skilllens_missingSkills', JSON.stringify(missingSkills));
  }, [missingSkills]);

  useEffect(() => {
    localStorage.setItem('skilllens_score', score);
  }, [score]);

  useEffect(() => {
    localStorage.setItem('skilllens_onboarded', onboarded);
  }, [onboarded]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (!onboarded) {
    return (
      <Onboarding 
        onComplete={(selectedRole, selectedExp, selectedLoc) => {
          setFilters({ role: selectedRole, experience: selectedExp, location: selectedLoc });
          setOnboarded(true);
          setActiveTab('dashboard');
        }} 
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard filters={filters} />;
      case 'skillgraph':
        return <SkillGraph filters={filters} />;
      case 'resume':
        return (
          <ResumeAnalyzer 
            filters={filters}
            resumeText={resumeText}
            setResumeText={setResumeText}
            analyzed={analyzed}
            setAnalyzed={setAnalyzed}
            matchedSkills={matchedSkills}
            setMatchedSkills={setMatchedSkills}
            missingSkills={missingSkills}
            setMissingSkills={setMissingSkills}
            score={score}
            setScore={setScore}
          />
        );
      case 'roadmap':
        return (
          <Roadmap 
            filters={filters}
            missingSkills={missingSkills}
            analyzed={analyzed}
          />
        );
      case 'projects':
        return <Projects filters={filters} />;
      case 'interview':
        return <InterviewPrep filters={filters} />;
      case 'compare':
        return <CompanyCompare filters={filters} matchedSkills={matchedSkills} />;
      case 'advisor':
        return (
          <CareerAdvisor 
            filters={filters} 
            matchedSkills={matchedSkills} 
            missingSkills={missingSkills} 
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onResetOnboarding={() => setOnboarded(false)}
      />
      
      <main className="main-content">
        <header className="content-header">
          <div>
            <span className="badge badge-primary">SkillLens Intelligence Engine</span>
            <h1 style={{ marginTop: '0.25rem' }}>
              Learn what companies actually hire for.
            </h1>
          </div>
          
          <div className="global-filters glass-card" style={{ padding: '0.75rem 1.25rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>ROLE</label>
              <select 
                value={filters.role} 
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="select-input"
              >
                <option value="backend">Backend Engineer</option>
                <option value="frontend">Frontend Engineer</option>
                <option value="fullstack">Fullstack Developer</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>EXPERIENCE</label>
              <select 
                value={filters.experience} 
                onChange={(e) => handleFilterChange('experience', e.target.value)}
                className="select-input"
              >
                <option value="0-1">0 - 1 Years</option>
                <option value="1">1 Year</option>
                <option value="1-3">1 - 3 Years</option>
                <option value="3-5">3 - 5 Years</option>
                <option value="5+">5+ Years</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>LOCATION</label>
              <select 
                value={filters.location} 
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="select-input"
              >
                <option value="India">India</option>
                <option value="US">United States</option>
                <option value="Remote">Remote (Global)</option>
              </select>
            </div>
          </div>
        </header>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {renderContent()}
        </section>
      </main>
    </div>
  );
}
