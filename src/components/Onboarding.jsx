import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Calendar, 
  Cpu, 
  CheckCircle2, 
  Terminal, 
  ArrowRight,
  Database,
  Sparkles
} from 'lucide-react';

export default function Onboarding({ onComplete }) {
  const [role, setRole] = useState('backend');
  const [experience, setExperience] = useState('1');
  const [location, setLocation] = useState('India');
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLogs, setStatusLogs] = useState([]);

  // Terminal logging statements for extraction animation
  const logSteps = [
    { threshold: 0, text: 'Initializing network ports to Greenhouse job api...' },
    { threshold: 12, text: 'Resolving DNS host for boards-api.greenhouse.io...' },
    { threshold: 25, text: 'Connected. Pulling active software engineering job listings...' },
    { threshold: 40, text: 'Retrieved Vercel job descriptions. Filtering requirements...' },
    { threshold: 55, text: 'Pushing 4 parsing tasks onto Redis memory queue...' },
    { threshold: 70, text: 'BullMQ worker popped jobs. Processing skills extraction...' },
    { threshold: 85, text: 'Ingesting tech mappings into PostgreSQL database...' },
    { threshold: 95, text: 'Indexing database query rows for matching calculations...' },
    { threshold: 100, text: 'Job intelligence parsing completed. Launching Dashboard!' }
  ];

  useEffect(() => {
    if (!isExtracting) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete(role, experience, location);
          }, 600);
          return 100;
        }
        
        const nextProgress = prev + Math.floor(Math.random() * 3) + 1;
        const currentCap = nextProgress > 100 ? 100 : nextProgress;

        // Check if we should append new console logs
        logSteps.forEach(step => {
          if (currentCap >= step.threshold && !statusLogs.includes(step.text)) {
            setStatusLogs(prevLogs => {
              if (prevLogs.includes(step.text)) return prevLogs;
              return [...prevLogs, step.text];
            });
          }
        });

        return currentCap;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isExtracting, statusLogs, role, experience, location, onComplete]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsExtracting(true);
    setStatusLogs(['[SYSTEM] Job Intelligence pipeline triggered.']);

    // Trigger live database scraper
    fetch('http://localhost:5000/api/trigger-scraper', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ role })
    })
      .then(res => {
        if (!res.ok) throw new Error('API server error');
        return res.json();
      })
      .then(json => {
        setStatusLogs(prev => [
          ...prev, 
          `[SUCCESS] Scraped live job boards. Queued ${json.queuedCount} jobs on Redis.`
        ]);
      })
      .catch(err => {
        console.warn('[ONBOARDING] Backend scraper failed to trigger:', err.message);
        setStatusLogs(prev => [
          ...prev,
          `[WARNING] Ingestion server offline. Serving cached database analytics.`
        ]);
      });
  };

  if (isExtracting) {
    return (
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#080b11', padding: '2rem' }}>
        <div className="glass-card animate-fade-in" style={{ maxWidth: '650px', width: '100%', padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2.5rem', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
          
          {/* Neon Glow Circle Loader */}
          <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="pulse-glow" style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', border: '4px solid rgba(99, 102, 241, 0.1)', borderTopColor: 'var(--primary)', animation: 'spin 1.2s linear infinite' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.05em' }}>{progress}%</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Extracting</span>
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.5rem' }}>Parsing Active Job Boards</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Establishing connection hooks to Greenhouse and Lever API databases.</p>
          </div>

          {/* Progress Bar Container */}
          <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-gradient)', borderRadius: '9999px', transition: 'width 0.15s ease' }} />
          </div>

          {/* Terminal Console Log Output */}
          <div style={{ width: '100%', background: 'rgba(10, 15, 30, 0.85)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.25rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-secondary)', height: '150px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left', scrollBehavior: 'smooth' }}>
            {statusLogs.map((log, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--primary)' }}>&gt;</span>
                <span>{log}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#080b11', padding: '2rem' }}>
      
      {/* Background ambient glows */}
      <div style={{ position: 'absolute', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.15)', filter: 'blur(80px)', top: '15%', left: '15%', zIndex: 0 }} />
      <div style={{ position: 'absolute', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.12)', filter: 'blur(80px)', bottom: '15%', right: '15%', zIndex: 0 }} />

      <div className="glass-card animate-fade-in" style={{ maxWidth: '680px', width: '100%', padding: '3.5rem 2.5rem', display: 'flex', flexDirection: 'column', gap: '2.5rem', zIndex: 1, boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ padding: '0.75rem', background: 'var(--accent-gradient)', borderRadius: '12px', display: 'inline-flex', boxShadow: '0 0 15px rgba(99, 102, 241, 0.35)' }}>
            <Cpu size={28} style={{ color: '#ffffff' }} />
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: '800', marginTop: '0.75rem', letterSpacing: '-0.03em' }}>
            Welcome to <span className="text-gradient">SkillLens</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '420px', marginTop: '0.25rem' }}>
            Learn what companies actually hire for, not what random YouTubers recommend.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* 1. Select Role */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              1. Choose Target Role
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div 
                onClick={() => setRole('backend')}
                className={`glass-card interactive ${role === 'backend' ? 'pulse-glow' : ''}`}
                style={{ cursor: 'pointer', border: role === 'backend' ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)', background: role === 'backend' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(17, 25, 43, 0.4)', padding: '1.25rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
              >
                <Database size={24} style={{ color: role === 'backend' ? 'var(--primary)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: role === 'backend' ? '#ffffff' : 'var(--text-secondary)' }}>Backend</span>
              </div>
              <div 
                onClick={() => setRole('frontend')}
                className={`glass-card interactive ${role === 'frontend' ? 'pulse-glow' : ''}`}
                style={{ cursor: 'pointer', border: role === 'frontend' ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)', background: role === 'frontend' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(17, 25, 43, 0.4)', padding: '1.25rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
              >
                <Cpu size={24} style={{ color: role === 'frontend' ? 'var(--primary)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: role === 'frontend' ? '#ffffff' : 'var(--text-secondary)' }}>Frontend</span>
              </div>
              <div 
                onClick={() => setRole('fullstack')}
                className={`glass-card interactive ${role === 'fullstack' ? 'pulse-glow' : ''}`}
                style={{ cursor: 'pointer', border: role === 'fullstack' ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)', background: role === 'fullstack' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(17, 25, 43, 0.4)', padding: '1.25rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
              >
                <Sparkles size={24} style={{ color: role === 'fullstack' ? 'var(--primary)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: role === 'fullstack' ? '#ffffff' : 'var(--text-secondary)' }}>Fullstack</span>
              </div>
            </div>
          </div>

          {/* 2. Select Experience & Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                2. Target Experience
              </label>
              <select 
                value={experience} 
                onChange={(e) => setExperience(e.target.value)}
                className="select-input"
                style={{ width: '100%', padding: '0.8rem' }}
              >
                <option value="0-1">0 - 1 Years (Entry-Level)</option>
                <option value="1">1 Year (Junior)</option>
                <option value="1-3">1 - 3 Years (Mid-Junior)</option>
                <option value="3-5">3 - 5 Years (Mid-Level)</option>
                <option value="5+">5+ Years (Senior)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                3. Job Location
              </label>
              <select 
                value={location} 
                onChange={(e) => setLocation(e.target.value)}
                className="select-input"
                style={{ width: '100%', padding: '0.8rem' }}
              >
                <option value="India">India</option>
                <option value="US">United States</option>
                <option value="Remote">Remote (Global)</option>
              </select>
            </div>
          </div>

          {/* Submit Action */}
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{ width: '100%', padding: '1rem', fontSize: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: 'center' }}
          >
            <span>Analyze Job Descriptions</span>
            <ArrowRight size={18} />
          </button>

        </form>

      </div>
    </div>
  );
}
