import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  CheckSquare, 
  Square, 
  ExternalLink, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Award,
  Info,
  ArrowRight
} from 'lucide-react';

export default function Roadmap({ filters, missingSkills, analyzed }) {
  // Determine weekly modules
  const getWeeklyModules = () => {
    // Standard roadmap if not analyzed
    const skillsToLearn = analyzed && missingSkills.length > 0 
      ? missingSkills 
      : filters.role === 'backend' 
        ? ['Docker', 'Redis', 'PostgreSQL', 'Kafka', 'AWS Cloud', 'Kubernetes']
        : filters.role === 'frontend'
          ? ['TypeScript', 'Next.js App Router', 'Zustand State', 'Jest & RTL', 'GraphQL Integration']
          : ['TypeScript', 'PostgreSQL', 'Docker', 'AWS Cloud Integration', 'Redis Caching'];

    const tasksMap = {
      'Docker': [
        'Understand containerization vs virtualization, container image layers, and isolation features.',
        'Write a custom Dockerfile for an application service (multi-stage builds, caching package installs).',
        'Configure Docker Compose for a multi-container stack (web service, database, cache) with port mapping.'
      ],
      'Redis': [
        'Understand caching models: Cache-Aside, Write-Through, and cache invalidation policies (TTL, LRU).',
        'Write Redis client connections in your application framework and cache database query payloads.',
        'Implement Redis-based rate limiting or session-store middleware in your API.'
      ],
      'PostgreSQL': [
        'Design optimized SQL schemas, foreign keys, and indexes (B-Tree, GIN) for rapid retrievals.',
        'Analyze SQL queries using EXPLAIN and EXPLAIN ANALYZE to diagnose index misses and sequential scans.',
        'Implement database transactions and handle race conditions (ACID properties, row locking).'
      ],
      'Kafka': [
        'Understand message queue concepts: producers, consumers, brokers, topics, and offset partitioning.',
        'Configure a local Kafka broker using Docker and write consumer/producer event hooks in your codebase.',
        'Design an event-driven flow (e.g., placing an order triggers a notification and updates inventory async).'
      ],
      'AWS Cloud': [
        'Understand core cloud systems: virtual machines (EC2), containers (ECS), and object storage (S3).',
        'Configure AWS CLI IAM keys and credentials securely on your local environment.',
        'Deploy a containerized application to AWS ECS (Fargate) and configure routing load balancers.'
      ],
      'AWS Cloud Integration': [
        'Configure AWS CLI IAM credentials securely on your local environment.',
        'Deploy a containerized full-stack application to AWS ECS (Fargate) and connect it to a database.',
        'Store static media files using AWS S3 storage buckets with secure pre-signed URLs.'
      ],
      'Kubernetes': [
        'Learn Kubernetes concepts: Pods, Deployments, Services, ConfigMaps, and Secrets.',
        'Deploy a local cluster using minikube or Kind and write YAML manifests for your application service.',
        'Configure horizontal pod autoscaling (HPA) and inspect system container log streams.'
      ],
      'TypeScript': [
        'Configure typescript strict compilation compiler flags in tsconfig.json.',
        'Define interface signatures, unions, generics, and strict null/undefined checks.',
        'Convert an existing Javascript application module to TypeScript and resolve compiler errors.'
      ],
      'Next.js App Router': [
        'Understand directory-based layouts, page files, loading states, and error boundary structures.',
        'Master React Server Components vs Client Components rendering paradigms.',
        'Implement Server Actions for form submissions and configure dynamic cache revalidation.'
      ],
      'Zustand State': [
        'Create localized stores with actions, states, and selectors.',
        'Implement state persistence middleware saving user preferences to LocalStorage.',
        'Refactor complex React context hooks to Zustand selectors to optimize render times.'
      ],
      'Jest & RTL': [
        'Write unit tests verifying utilities and business algorithms.',
        'Mock external API requests and database queries using Jest mock functions.',
        'Use React Testing Library to query DOM states and fire user interaction events (user-event).'
      ],
      'GraphQL Integration': [
        'Write schema declarations, Queries, Mutations, and Resolver schemas.',
        'Integrate client libraries (Apollo Client or Urql) and configure query cache policies.',
        'Design optimized batch loaders (DataLoader pattern) to resolve N+1 database querying issues.'
      ]
    };

    const resourcesMap = {
      'Docker': [
        { name: 'Docker Handbook', url: 'https://www.freecodecamp.org/news/the-docker-handbook/' },
        { name: 'Containerizing Node.js Apps', url: 'https://docs.docker.com/language/nodejs/' }
      ],
      'Redis': [
        { name: 'Redis University courses', url: 'https://university.redis.com/' },
        { name: 'Caching Patterns guide', url: 'https://redis.io/docs/manual/client-side-caching/' }
      ],
      'PostgreSQL': [
        { name: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/' },
        { name: 'SQL Indexing Explained', url: 'https://use-the-index-luke.com/' }
      ],
      'Kafka': [
        { name: 'Kafka Getting Started', url: 'https://kafka.apache.org/quickstart' },
        { name: 'Event-driven Architectures guide', url: 'https://developer.confluent.io/learn/' }
      ],
      'AWS Cloud': [
        { name: 'AWS Fargate Deployments', url: 'https://aws.amazon.com/fargate/getting-started/' },
        { name: 'AWS Workshop Center', url: 'https://workshops.aws/' }
      ],
      'AWS Cloud Integration': [
        { name: 'AWS ECS Workshops', url: 'https://ecsworkshop.com/' },
        { name: 'AWS S3 Developer docs', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html' }
      ],
      'Kubernetes': [
        { name: 'Kubernetes Basics tutorial', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/' },
        { name: 'Minikube Getting Started', url: 'https://minikube.sigs.k8s.io/docs/start/' }
      ],
      'TypeScript': [
        { name: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
        { name: 'Total TypeScript tutorials', url: 'https://www.totaltypescript.com/' }
      ],
      'Next.js App Router': [
        { name: 'Next.js Foundations', url: 'https://nextjs.org/learn' },
        { name: 'RSC Architecture Deepdive', url: 'https://react.dev/reference/react/use-server' }
      ],
      'Zustand State': [
        { name: 'Zustand Documentation', url: 'https://zustand.docs.pmnd.rs/getting-started/introduction' }
      ],
      'Jest & RTL': [
        { name: 'Testing React Apps Guide', url: 'https://testing-library.com/docs/react-testing-library/intro/' }
      ],
      'GraphQL Integration': [
        { name: 'Introduction to GraphQL', url: 'https://graphql.org/learn/' }
      ]
    };

    return skillsToLearn.map((skill, index) => ({
      week: index + 1,
      skill: skill,
      tasks: tasksMap[skill] || [
        `Learn the fundamentals and core commands of ${skill}.`,
        `Integrate ${skill} into a local development project.`,
        `Write basic configurations and test setup for ${skill}.`
      ],
      resources: resourcesMap[skill] || [
        { name: `${skill} Documentation`, url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' documentation')}` }
      ]
    }));
  };

  const [modules, setModules] = useState([]);
  const [expandedWeek, setExpandedWeek] = useState(1);
  const [checkedTasks, setCheckedTasks] = useState(() => {
    const saved = localStorage.getItem(`skilllens_checkedTasks_${filters.role}`);
    return saved ? JSON.parse(saved) : {};
  });

  // Re-generate roadmap when filters or missingSkills change
  useEffect(() => {
    const mods = getWeeklyModules();
    setModules(mods);
    setExpandedWeek(1);
  }, [filters.role, missingSkills, analyzed]);

  // Sync checklist progress to LocalStorage
  useEffect(() => {
    localStorage.setItem(`skilllens_checkedTasks_${filters.role}`, JSON.stringify(checkedTasks));
  }, [checkedTasks, filters.role]);

  // Handle task check/uncheck
  const toggleTask = (weekId, taskIndex) => {
    const key = `${weekId}-${taskIndex}`;
    setCheckedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Compute stats
  const getTotalTasksCount = () => {
    return modules.reduce((sum, mod) => sum + mod.tasks.length, 0);
  };

  const getCompletedTasksCount = () => {
    return Object.values(checkedTasks).filter(Boolean).length;
  };

  const getWeekCompletionPercentage = (mod) => {
    const weekTasks = mod.tasks;
    let completed = 0;
    weekTasks.forEach((_, idx) => {
      if (checkedTasks[`${mod.week}-${idx}`]) completed++;
    });
    return Math.round((completed / weekTasks.length) * 100);
  };

  const totalTasks = getTotalTasksCount();
  const completedTasks = getCompletedTasksCount();
  const overallPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Banner and Status Tracker */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '2rem' }}>
        
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Compass size={24} className="text-gradient" />
            <h3>
              {analyzed 
                ? 'Your Personalized Learning Path' 
                : 'Default Industry-Standard roadmap'}
            </h3>
          </div>
          
          <p style={{ fontSize: '0.9rem' }}>
            {analyzed 
              ? `SkillLens parsed your resume gaps and structured a ${modules.length}-week learning path to maximize your compatibility against hiring trends.` 
              : 'Analyze your resume first to filter out skills you already possess and focus exclusively on what companies expect in job descriptions.'}
          </p>

          {!analyzed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.15)', padding: '0.6rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', color: 'var(--warning)', marginTop: '0.25rem' }}>
              <Info size={16} style={{ flexShrink: 0 }} />
              <span>We recommend uploading your resume in the **Resume Analyzer** tab to create a custom path.</span>
            </div>
          )}
        </div>

        {/* Progress Tracker Card */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Circular SVG overall progress */}
          <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0 }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="transparent" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
              <circle 
                cx="50" cy="50" r="42" 
                fill="transparent" 
                stroke="var(--secondary)" 
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - overallPercentage / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff' }}>{overallPercentage}%</span>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.95rem', color: '#ffffff' }}>Roadmap Progress</h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', margin: '0.2rem 0 0.5rem' }}>
              {completedTasks} of {totalTasks} tasks completed
            </span>
            {overallPercentage === 100 && (
              <span className="badge badge-success" style={{ display: 'inline-flex', gap: '0.25rem', alignItems: 'center' }}>
                <Award size={10} /> Certified Ready
              </span>
            )}
          </div>
        </div>

      </div>

      {/* Week by Week Modules Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {modules.map((mod) => {
          const isExpanded = expandedWeek === mod.week;
          const weekComp = getWeekCompletionPercentage(mod);
          const isWeekCompleted = weekComp === 100;

          return (
            <div 
              key={mod.week} 
              className="glass-card" 
              style={{ 
                padding: 0, 
                border: isWeekCompleted ? '1px solid rgba(16, 185, 129, 0.3)' : isExpanded ? '1px solid var(--card-border-active)' : '1px solid var(--card-border)',
                background: isWeekCompleted ? 'rgba(16, 185, 129, 0.02)' : 'var(--card-bg)',
                transition: 'all 0.3s ease',
                overflow: 'hidden'
              }}
            >
              {/* Accordion Header */}
              <div 
                onClick={() => setExpandedWeek(isExpanded ? null : mod.week)}
                style={{ 
                  padding: '1.25rem 1.5rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  cursor: 'pointer',
                  userSelect: 'none',
                  background: isExpanded ? 'rgba(255,255,255,0.01)' : 'transparent'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    padding: '0.5rem 0.85rem', 
                    background: isWeekCompleted ? 'var(--success-glow)' : 'rgba(99, 102, 241, 0.1)', 
                    border: `1px solid ${isWeekCompleted ? 'var(--success)' : 'rgba(99, 102, 241, 0.2)'}`,
                    borderRadius: '8px', 
                    color: isWeekCompleted ? 'var(--success)' : 'var(--primary)',
                    fontWeight: '700',
                    fontSize: '0.85rem'
                  }}>
                    WEEK {mod.week}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      Focus: {mod.skill}
                      {isWeekCompleted && <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />}
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  {/* Progress Indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '80px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${weekComp}%`, background: isWeekCompleted ? 'var(--success)' : 'var(--primary)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: isWeekCompleted ? 'var(--success)' : 'var(--text-secondary)', width: '32px', textAlign: 'right' }}>
                      {weekComp}%
                    </span>
                  </div>

                  {isExpanded ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
                </div>
              </div>

              {/* Accordion Body */}
              {isExpanded && (
                <div style={{ padding: '0 1.5rem 1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.03)', display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.25rem' }}>
                  
                  {/* Tasks Checklist */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      WEEKLY ACTION CHECKLIST
                    </span>

                    {mod.tasks.map((task, idx) => {
                      const isChecked = !!checkedTasks[`${mod.week}-${idx}`];
                      return (
                        <div 
                          key={idx} 
                          onClick={() => toggleTask(mod.week, idx)}
                          style={{ 
                            display: 'flex', 
                            gap: '0.85rem', 
                            alignItems: 'flex-start', 
                            padding: '0.75rem 1rem', 
                            background: isChecked ? 'rgba(99, 102, 241, 0.02)' : 'rgba(255,255,255,0.01)', 
                            border: `1px solid ${isChecked ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)'}`,
                            borderRadius: '8px', 
                            cursor: 'pointer',
                            userSelect: 'none',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{ marginTop: '0.1rem', color: isChecked ? 'var(--primary)' : 'var(--text-muted)', flexShrink: 0 }}>
                            {isChecked ? <CheckSquare size={16} /> : <Square size={16} />}
                          </div>
                          <span style={{ 
                            fontSize: '0.9rem', 
                            color: isChecked ? 'var(--text-secondary)' : '#ffffff', 
                            textDecoration: isChecked ? 'line-through' : 'none',
                            lineHeight: 1.5
                          }}>
                            {task}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Learning Resources */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <BookOpen size={12} /> RECOMMENDED TUTORIALS & GUIDES
                    </span>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.25rem' }}>
                      {mod.resources.map((res, index) => (
                        <a 
                          key={index} 
                          href={res.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-secondary"
                          style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255,255,255,0.02)' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>{res.name}</span>
                          <ExternalLink size={12} style={{ color: 'var(--primary)' }} />
                        </a>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
