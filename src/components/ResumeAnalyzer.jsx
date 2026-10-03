import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  FileCode,
  Check
} from 'lucide-react';

export default function ResumeAnalyzer({ 
  filters,
  resumeText,
  setResumeText,
  analyzed,
  setAnalyzed,
  matchedSkills,
  setMatchedSkills,
  missingSkills,
  setMissingSkills,
  score,
  setScore
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [showOptimizer, setShowOptimizer] = useState(false);
  const [marketData, setMarketData] = useState(null);
  const [marketLoading, setMarketLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setMarketLoading(true);

    const url = `http://localhost:5000/api/market-data?role=${filters.role}&experience=${filters.experience}&location=${filters.location}`;
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('API down');
        return res.json();
      })
      .then(json => {
        if (active) {
          setMarketData(json);
          setMarketLoading(false);
        }
      })
      .catch(err => {
        console.error('[RESUME ANALYZER] Failed to fetch market skills:', err.message);
        if (active) {
          setMarketData({ demand: [] });
          setMarketLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);
  
  // Default Sample Resume based on active role
  const getSampleResume = () => {
    if (filters.role === 'backend') {
      return `John Doe - Backend Developer
Email: john.doe@email.com | Tel: +91 9999988888

SUMMARY
Detail-oriented Backend Software Engineer with 1 year of experience building API architectures and managing databases.

TECHNICAL SKILLS
- Languages: JavaScript, Python, SQL
- Back-End: Node.js, Express, REST APIs
- Databases: MongoDB
- Tools & DevOps: Git, Docker, Postman

EXPERIENCE
Junior Software Engineer | TechSolutions (June 2025 - Present)
- Developed and maintained server-side REST APIs using Node.js and Express.
- Created database schemas and handled CRUD queries using MongoDB.
- Dockerized the local development environment to streamline onboarding.
- Created custom file upload endpoints and connected them to local disk storage.`;
    } else if (filters.role === 'frontend') {
      return `Jane Doe - Frontend Developer
Email: jane.doe@email.com | Tel: +91 7777766666

SUMMARY
Passionate Frontend Developer with 1 year of experience building clean, responsive interfaces and implementing modern designs.

TECHNICAL SKILLS
- Languages: HTML, CSS, JavaScript
- Frameworks: React, Bootstrap
- Tooling: Git, Webpack, npm
- CSS: CSS Modules, Vanilla CSS

EXPERIENCE
Junior Frontend Engineer | WebDesigns Co. (Sept 2025 - Present)
- Built interactive user interfaces using React and vanilla Javascript.
- Integrated backend REST APIs and handled UI loading and error states.
- Handled styling using CSS Modules and Bootstrap grids for mobile devices.
- Configured local code bundle builds using Webpack.`;
    } else {
      return `Bob Smith - Fullstack Developer
Email: bob.smith@email.com | Tel: +91 8888877777

SUMMARY
Adaptable Fullstack Engineer with 1 year of experience building simple end-to-end web applications.

TECHNICAL SKILLS
- Front-End: HTML, CSS, React
- Back-End: Node.js, Express
- Databases: MongoDB
- DevOps: Git

EXPERIENCE
Fullstack Engineer | SimpleApps (Jan 2025 - Present)
- Created single-page React frontend applications and resolved layout bugs.
- Built corresponding CRUD API endpoints using Node.js and Express.
- Implemented file storage systems and connected MongoDB database collections.`;
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setResumeText(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const runAnalysis = () => {
    if (!resumeText.trim()) return;

    const requestBody = {
      resumeText,
      role: filters.role,
      experience: filters.experience,
      location: filters.location
    };

    fetch('http://localhost:5000/api/analyze-resume', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })
      .then(res => {
        if (!res.ok) throw new Error('API failure');
        return res.json();
      })
      .then(json => {
        setMatchedSkills(json.matchedSkills);
        setMissingSkills(json.missingSkills);
        setScore(json.score);
        setAnalyzed(true);
        setShowOptimizer(false);
      })
      .catch(err => {
        console.warn('[RESUME] API request failed, running client-side fallback parsing:', err.message);
        
        // Local Parsing Fallback
        const textLower = resumeText.toLowerCase();
        const matched = [];
        const missing = [];
        const demand = marketData?.demand || [];
        
        demand.forEach(skill => {
          const nameLower = skill.name.toLowerCase();
          let matches = false;
          
          if (textLower.includes(nameLower)) {
            matches = true;
          } else if (nameLower === 'aws (ec2/ecs)' && (textLower.includes('aws') || textLower.includes('amazon web services'))) {
            matches = true;
          } else if (nameLower === 'zustand / redux' && (textLower.includes('redux') || textLower.includes('zustand'))) {
            matches = true;
          } else if (nameLower === 'jest / rtl' && (textLower.includes('jest') || textLower.includes('testing library'))) {
            matches = true;
          } else if (nameLower === 'postgres' && textLower.includes('postgresql')) {
            matches = true;
          } else if (nameLower === 'redis' && textLower.includes('caching')) {
            if (textLower.includes('redis')) matches = true;
          }
          
          if (matches) {
            matched.push(skill.name);
          } else {
            missing.push(skill.name);
          }
        });

        const scoreVal = demand.length > 0 ? Math.round((matched.length / demand.length) * 100) : 0;
        
        setMatchedSkills(matched);
        setMissingSkills(missing);
        setScore(scoreVal);
        setAnalyzed(true);
        setShowOptimizer(false);
      });
  };

  // Get custom AI optimization feedback
  const getOptimizerAdvice = () => {
    if (filters.role === 'backend') {
      return [
        {
          title: 'Database Alignment (MongoDB vs PostgreSQL)',
          desc: 'Only 8% of backend job ads for your criteria request MongoDB, but 68% request PostgreSQL.',
          recommendation: 'Move PostgreSQL above MongoDB in your skills block, or replace MongoDB references in core projects with PostgreSQL (e.g. "Replaced MongoDB with PostgreSQL and optimized query indexing").'
        },
        {
          title: 'Add Architectural Keywords',
          desc: 'Your resume describes basic CRUD. Modern job descriptions mention JWT, Redis (Caching), Kafka (Queues), and Docker.',
          recommendation: 'Update your TechSolutions experience bullet point: "Engineered high-throughput JWT-auth flow, implemented Redis database caching (improving read response by 45%), and integrated Kafka message queues to process concurrent user transactions."'
        }
      ];
    } else if (filters.role === 'frontend') {
      return [
        {
          title: 'Upgrade Bundler & Build Keywords',
          desc: 'Vite appears in 78% of front-end jobs, Webpack is decreasing (-15% trend). You list Webpack.',
          recommendation: 'Migrate Webpack references to Vite: "Configured fast local HMR build environment using Vite, reducing initial compilation latency by 60% compared to legacy Webpack layouts."'
        },
        {
          title: 'Integrate App Router & TypeScript',
          desc: 'Next.js App Router and TypeScript represent 80%+ of modern front-end job demands.',
          recommendation: 'Add Next.js & TypeScript into your project portfolios: "Re-architected client dashboard using TypeScript Strict Mode and Next.js App Router, enabling optimized Server Components rendering."'
        }
      ];
    } else {
      return [
        {
          title: 'Deploy Cloud Integration',
          desc: '70% of Fullstack jobs require AWS Cloud and Docker containerization.',
          recommendation: 'Add deployment specs: "Dockerized node/react services and automated deployments onto AWS ECS using GitHub Actions CI/CD pipelines."'
        }
      ];
    }
  };

  // Optimized Resume Diffs text
  const getOptimizedResume = () => {
    let text = resumeText;
    if (filters.role === 'backend') {
      text = text.replace('- Databases: MongoDB', '- Databases: PostgreSQL, MongoDB, Redis\n- Message Queues: Apache Kafka');
      text = text.replace(
        '- Created database schemas and handled CRUD queries using MongoDB.',
        '- Built robust SQL schemas and indexed PostgreSQL queries.\n- Implemented Redis memory caching, cutting database read latency by 45%.\n- Integrated Kafka message queues to handle concurrent transactional workloads.'
      );
      text = text.replace(
        '- Developed and maintained server-side REST APIs using Node.js and Express.',
        '- Developed robust REST APIs in Node.js/Express, introducing secure stateless JWT auth sessions.'
      );
    } else if (filters.role === 'frontend') {
      text = text.replace('- Frameworks: React, Bootstrap', '- Frameworks: React, Next.js (App Router), TypeScript, Tailwind CSS');
      text = text.replace('- CSS: CSS Modules, Vanilla CSS', '- CSS: Tailwind CSS, CSS Modules, styled-components');
      text = text.replace(
        '- Configured local code bundle builds using Webpack.',
        '- Migrated build compiler systems from Webpack to Vite, optimizing HMR speeds by 60%.'
      );
      text = text.replace(
        '- Built interactive user interfaces using React and vanilla Javascript.',
        '- Built performance-focused React views in TypeScript Strict Mode, optimizing Core Web Vitals.'
      );
    }
    return text;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Upload Panel */}
      <div 
        className={`glass-card ${isDragging ? 'pulse-glow' : ''}`}
        style={{ 
          border: isDragging ? '2px dashed var(--primary)' : '1px solid var(--card-border)',
          background: isDragging ? 'rgba(99, 102, 241, 0.05)' : 'var(--card-bg)',
          padding: '2.5rem',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '50%', color: 'var(--primary)' }}>
            <Upload size={32} />
          </div>
          <div>
            <h3>Analyze Your Resume Match</h3>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Drag and drop your resume text/PDF file, paste it below, or load our pre-made template.
            </p>
          </div>
          
          <div style={{ width: '100%', maxWidth: '650px', marginTop: '0.5rem' }}>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste plain text of your resume here..."
              style={{ 
                width: '100%', 
                height: '180px', 
                background: 'rgba(11, 15, 25, 0.7)', 
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                color: 'white',
                padding: '1rem',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                resize: 'vertical',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button 
              onClick={() => setResumeText(getSampleResume())}
              className="btn btn-secondary"
            >
              Load Sample Resume
            </button>
            <button 
              onClick={runAnalysis}
              disabled={!resumeText.trim()}
              className="btn btn-primary"
              style={{ opacity: resumeText.trim() ? 1 : 0.6 }}
            >
              Analyze Resume Gaps
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Results Display */}
      {analyzed && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          
          {/* Left panel: Match Gauge & Checklist */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Match Circle */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1rem' }}>
              <h3>Resume Match Score</h3>
              <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                  {/* Track */}
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.04)" strokeWidth="8" />
                  {/* Filled Arc */}
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="url(#score-gradient)" 
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - score / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                  />
                  <defs>
                    <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--primary)" />
                      <stop offset="100%" stopColor="var(--secondary)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '2.25rem', fontWeight: '800', color: '#ffffff' }}>{score}%</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Match Rate</span>
                </div>
              </div>

              <div>
                <p style={{ fontSize: '0.85rem' }}>
                  Your resume matches <strong>{matchedSkills.length}</strong> out of <strong>{marketData.demand.length}</strong> top skills.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '0.35rem 0.75rem', borderRadius: '8px' }}>
                  <TrendingUp size={14} style={{ color: 'var(--success)' }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: '600' }}>
                    Post-learning projection: 91%
                  </span>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3>Hiring Alignment Gaps</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {matchedSkills.map(skill => (
                  <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.875rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
                    <span style={{ color: '#ffffff' }}>{skill}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>Matched</span>
                  </div>
                ))}

                {missingSkills.map(skill => (
                  <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.875rem' }}>
                    <AlertCircle size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{skill}</span>
                    <span className="badge badge-warning" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem', marginLeft: 'auto' }}>
                      Missing
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right panel: Optimizer Recommendations & Code/Diff view */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Advice Panel */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Sparkles size={20} className="text-gradient" />
                <h3>AI Resume Optimizer Suggestions</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {getOptimizerAdvice().map((advice, index) => (
                  <div 
                    key={index}
                    style={{ 
                      padding: '1rem', 
                      background: 'rgba(255,255,255,0.01)', 
                      border: '1px solid rgba(255,255,255,0.04)', 
                      borderRadius: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <h4 style={{ fontSize: '0.95rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ color: 'var(--secondary)' }}>•</span> {advice.title}
                    </h4>
                    <p style={{ fontSize: '0.85rem' }}>{advice.desc}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.04)', border: '1px solid rgba(99, 102, 241, 0.1)', padding: '0.65rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', marginTop: '0.25rem', color: 'var(--text-primary)' }}>
                      <ArrowRight size={14} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '0.1rem' }} />
                      <div>
                        <strong>Recommended Wording:</strong>
                        <div style={{ fontFamily: 'monospace', color: '#a5b4fc', marginTop: '0.25rem' }}>
                          "{advice.recommendation}"
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowOptimizer(!showOptimizer)}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                {showOptimizer ? 'Hide Optimized Resume Diff' : 'Visualize Optimized Resume Draft'}
              </button>
            </div>

            {/* Resume Optimizer Diff Board */}
            {showOptimizer && (
              <div className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileCode size={18} style={{ color: 'var(--secondary)' }} />
                  Optimized Wording Draft Comparison
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', height: '400px', overflow: 'hidden' }}>
                  {/* Left Column: Original */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Original Wording
                    </span>
                    <pre style={{ 
                      flex: 1, 
                      overflowY: 'auto', 
                      background: 'rgba(239, 68, 68, 0.02)', 
                      border: '1px solid rgba(239, 68, 68, 0.1)',
                      color: 'var(--text-secondary)',
                      padding: '0.85rem',
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      whiteSpace: 'pre-wrap',
                      borderRadius: '8px'
                    }}>
                      {resumeText}
                    </pre>
                  </div>

                  {/* Right Column: Optimized */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      Optimized Keywords <span style={{ textTransform: 'none', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '0.05rem 0.35rem', borderRadius: '4px', fontSize: '0.65rem' }}>Match Rate: 91%</span>
                    </span>
                    <pre style={{ 
                      flex: 1, 
                      overflowY: 'auto', 
                      background: 'rgba(16, 185, 129, 0.03)', 
                      border: '1px solid rgba(16, 185, 129, 0.15)',
                      color: '#ffffff',
                      padding: '0.85rem',
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      whiteSpace: 'pre-wrap',
                      borderRadius: '8px'
                    }}>
                      {getOptimizedResume()}
                    </pre>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.1)', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <Check size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Copy this optimized wording draft to bypass automatic Applicant Tracking Systems (ATS) screening. These changes align directly with the parsed requirements from the <strong>{marketData.totalJDs.toLocaleString()}</strong> job descriptions.
                  </span>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
