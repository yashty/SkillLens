import { AlertTriangle, Inbox } from 'lucide-react';

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="glass-card state-card" role="status">
      <div className="spinner" />
      <h3>{label}</h3>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="glass-card state-card" role="alert">
      <AlertTriangle size={40} style={{ color: 'var(--warning)' }} />
      <h3>Could not load data</h3>
      <p>{message}</p>
      {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="glass-card state-card">
      <Inbox size={40} style={{ color: 'var(--text-muted)' }} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
