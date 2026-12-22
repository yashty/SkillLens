import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bot, Send, User } from 'lucide-react';
import { api } from '../api';

const TEMPLATES = [
  'What should I learn next based on my profile?',
  'What projects would help my interview chances?',
  'Is Kubernetes worth learning for my experience level?',
];

const GREETING = {
  sender: 'bot',
  text: 'Hello! Ask me about the skills requested in the job postings SkillLens has collected.',
};

// Minimal **bold** support; everything is rendered as text, never as HTML.
const renderBold = (text) =>
  text.split(/(\*\*.*?\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );

export default function CareerAdvisor({ filters, analysis }) {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((prev) => [...prev, { sender: 'user', text: message }]);
    setInput('');
    setBusy(true);
    try {
      const reply = await api('/advisor', {
        body: { ...filters, message, missingSkills: analysis?.missingSkills ?? [] },
      });
      setMessages((prev) => [...prev, { sender: 'bot', text: reply.text, source: reply.source }]);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'bot', text: `Sorry, that did not work: ${err.message}` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="split" style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '2rem' }}>
      <div className="glass-card chat">
        <div className="chat-log" aria-live="polite">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-row ${msg.sender}`}>
              {msg.sender === 'bot' ? <Bot size={18} /> : <User size={18} />}
              <div className="chat-bubble">
                {renderBold(msg.text)}
                {msg.source === 'summary' && <small>Automatic summary of posting data (not an AI reply)</small>}
                {msg.source === 'ai' && <small>AI generated. Check important details.</small>}
              </div>
            </div>
          ))}
          {busy && <p role="status">Thinking…</p>}
          <div ref={end} />
        </div>

        <form
          style={{ display: 'flex', gap: '0.75rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            aria-label="Your question"
            className="text-input"
            style={{ flex: 1, minWidth: 0 }}
            maxLength={1000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skills or what to learn next…"
          />
          <button className="btn btn-primary" type="submit" disabled={busy || !input.trim()} aria-label="Send">
            <Send size={16} />
          </button>
        </form>
      </div>

      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignSelf: 'start' }}>
        <h3>Quick questions</h3>
        {TEMPLATES.map((question) => (
          <button key={question} className="btn btn-secondary" style={{ justifyContent: 'flex-start', textAlign: 'left' }} onClick={() => send(question)}>
            <ArrowRight size={12} />
            <span>{question}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
