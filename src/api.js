import { useCallback, useEffect, useState } from 'react';

// Empty means same origin (Vite proxy in development, nginx in production).
const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function api(path, { body, signal } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: signal ?? AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setState({ path: null, data: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    api(path).then(
      (data) => active && setState({ path, data, error: null }),
      (error) => active && setState({ path, data: null, error: error.message }),
    );
    return () => {
      active = false;
    };
  }, [path, attempt]);

  // Never show results that belong to a previous filter selection.
  const current = state.path === path;
  return { data: current ? state.data : null, error: current ? state.error : null, loading: !current, retry };
}

export const filterQuery = (filters) => new URLSearchParams(filters).toString();
