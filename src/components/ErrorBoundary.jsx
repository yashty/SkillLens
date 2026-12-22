import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="glass-card state-card" role="alert">
        <h3>Something went wrong on this page</h3>
        <button className="btn btn-secondary" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}
