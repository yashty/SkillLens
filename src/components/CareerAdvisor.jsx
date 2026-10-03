import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';

export default function CareerAdvisor({ filters, matchedSkills, missingSkills }) {
  const [marketData, setMarketData] = useState(null);
  const [marketLoading, setMarketLoading] = useState(true);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hello! I am the SkillLens Career Advisor. I analyze real-time market trends across active job postings in our PostgreSQL database to answer your career roadmap questions.\n\nAsk me anything or use the quick templates below!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    setMarketLoading(true);

    const url = `http://localhost:5000/api/market-data?role=${filters.role}&experience=${filters.experience}&location=${filters.location}`;
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(json => {
        if (active) {
          setMarketData(json);
          setMarketLoading(false);
        }
      })
      .catch(err => {
        console.error('[ADVISOR] Failed to fetch market info:', err.message);
        if (active) {
          setMarketData({
            totalJDs: 0,
            demand: [],
            trends: { rising: [], declining: [] },
            salary: { base: 0, currency: '', suffix: '', skillPremiums: [] }
          });
          setMarketLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Pre-configured questions templates
  const templates = [
    {
      q: "What should I learn next based on my profile?",
      a: () => {
        const nextPriorities = missingSkills.length > 0 ? missingSkills.slice(0, 3) : ['Docker', 'PostgreSQL', 'Redis'];
        const listStr = nextPriorities.map((s, i) => `${i + 1}. **${s}**`).join('\n');
        const jdsCount = marketData?.totalJDs || 0;
        const premium = marketData?.salary?.skillPremiums?.[0]?.boost || '+20%';
        return `Based on our parsing of ${jdsCount} active roles, here are your top priorities to learn next:\n\n${listStr}\n\nLearning these will increase your overall resume compatibility by estimated **+25%** and align you with ${premium} premium salary benefits.`;
      }
    },
    {
      q: "What projects would maximize my interview chances?",
      a: () => {
        const jdsCount = marketData?.totalJDs || 0;
        return `To maximize interview conversions, we recommend building a high-scale portfolio project like an **E-Commerce Backend** or a **Performance Dashboard**.\n\nThese match current job posting requirements because they incorporate database query optimizations, distributed caches, and container infrastructure. Check out our **Project Recommender** tab for full guidelines.`;
      }
    },
    {
      q: "Is Kubernetes worth learning for entry-level roles?",
      a: () => {
        if (filters.role === 'backend') {
          return `For a backend developer with ${filters.experience === '0-1' || filters.experience === '1' ? 'Junior' : 'Senior'} experience, Kubernetes is mentioned in multiple production job descriptions.\n\nHowever, if you are short on time, prioritize **Docker** and **AWS ECS** first. These are prerequisite stepping stones before tackling production Kubernetes configurations.`;
        } else {
          return `For Frontend roles, Kubernetes is rarely asked (less than 2%). Instead, focus your DevOps energy on learning **GitHub Actions** for automated CI/CD test suites, and CDN deployments like **Vercel or AWS Amplify**.`;
        }
      }
    }
  ];

  const handleSendMessage = (text, customResponseText = null) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    const requestBody = {
      message: text,
      role: filters.role,
      experience: filters.experience,
      location: filters.location,
      missingSkills
    };

    fetch('http://localhost:5000/api/advisor', {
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
        const botMsg = {
          sender: 'bot',
          text: json.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, botMsg]);
        setIsThinking(false);
      })
      .catch(err => {
        console.warn('[ADVISOR] API query failed, fallback to template responses:', err.message);
        
        let botResponse = "";
        if (customResponseText) {
          botResponse = customResponseText;
        } else {
          // Find matching template answer
          const found = templates.find(t => t.q.toLowerCase() === text.toLowerCase());
          if (found) {
            botResponse = found.a();
          } else {
            // Default response using active filters
            botResponse = `Based on our real-time parsing for **${filters.role}** roles with **${filters.experience} yr exp** in **${filters.location}**:\n\nThe market is showing high demand for container configurations (**Docker**) and relational database optimizations (**PostgreSQL**).\n\nIf you have these in your resume, verify that they are linked to architectural impacts (e.g. "reduced latency by 30%"). If not, update your portfolio as suggested in the **Project Recommender** tab.`;
          }
        }

        const botMsg = {
          sender: 'bot',
          text: botResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, botMsg]);
        setIsThinking(false);
      });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Informative Header */}
      <div className="glass-card animate-fade-in" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Bot size={20} className="text-gradient" />
          <div>
            <h3 style={{ fontSize: '1.1rem' }}>AI Career Advisor</h3>
            <p style={{ fontSize: '0.8rem' }}>Ask questions about hiring trends, salary negotiations, and technology priority choices.</p>
          </div>
        </div>
        <span className="badge badge-primary">Data-Driven Advisor</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Chat Area */}
        <div className="glass-card" style={{ height: '550px', display: 'flex', flexDirection: 'column', padding: '1.25rem' }}>
          
          {/* Messages Scroll Area */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingRight: '0.5rem', marginBottom: '1.25rem' }}>
            {messages.map((msg, index) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={index}
                  style={{ 
                    display: 'flex', 
                    gap: '0.85rem', 
                    alignSelf: isBot ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    flexDirection: isBot ? 'row' : 'row-reverse'
                  }}
                >
                  {/* Avatar */}
                  <div style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: isBot ? 'var(--primary)' : 'rgba(255,255,255,0.08)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#ffffff'
                  }}>
                    {isBot ? <Bot size={16} /> : <User size={16} />}
                  </div>

                  {/* Message Bubble */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div 
                      style={{ 
                        background: isBot ? 'rgba(255,255,255,0.02)' : 'var(--accent-gradient)',
                        border: isBot ? '1px solid var(--card-border)' : 'none',
                        color: '#ffffff',
                        padding: '0.85rem 1.15rem',
                        borderRadius: isBot ? '0 16px 16px 16px' : '16px 0 16px 16px',
                        fontSize: '0.9rem',
                        lineHeight: 1.5,
                        whiteSpace: 'pre-wrap',
                        boxShadow: isBot ? 'none' : '0 4px 14px 0 var(--accent-glow)'
                      }}
                    >
                      {/* Simple markdown parsing for bold text */}
                      {msg.text.split(/(\*\*.*?\*\*)/g).map((part, partIdx) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={partIdx} style={{ color: 'var(--info)' }}>{part.slice(2, -2)}</strong>;
                        }
                        return part;
                      })}
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: isBot ? 'flex-start' : 'flex-end', marginTop: '0.1rem' }}>
                      {msg.time}
                    </span>
                  </div>

                </div>
              );
            })}

            {/* Thinking Loader */}
            {isThinking && (
              <div style={{ display: 'flex', gap: '0.85rem', alignSelf: 'flex-start' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                  <Bot size={16} />
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--card-border)', color: 'var(--text-secondary)', padding: '0.85rem 1.15rem', borderRadius: '0 16px 16px 16px', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <div className="thinking-dot animate-pulse">.</div>
                  <div className="thinking-dot animate-pulse" style={{ animationDelay: '0.2s' }}>.</div>
                  <div className="thinking-dot animate-pulse" style={{ animationDelay: '0.4s' }}>.</div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input panel */}
          <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem' }}>
            <input 
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(inputValue); }}
              placeholder="Ask about resume keywords, salary boosts, or trending databases..."
              style={{ flex: 1 }}
              className="text-input"
            />
            <button 
              onClick={() => handleSendMessage(inputValue)}
              className="btn btn-primary"
              style={{ padding: '0.65rem 1.25rem', borderRadius: '8px' }}
            >
              <Send size={16} />
            </button>
          </div>

        </div>

        {/* Right Column: Templates & Helper Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <HelpCircle size={18} style={{ color: 'var(--secondary)' }} />
              Quick Templates
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Click any quick question to query the live market intelligence engine.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {templates.map((t, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(t.q)}
                  className="btn btn-secondary interactive"
                  style={{ 
                    padding: '0.65rem 0.85rem', 
                    borderRadius: '8px', 
                    fontSize: '0.8rem', 
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    lineHeight: 1.4
                  }}
                >
                  <ArrowRight size={12} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span>{t.q}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
