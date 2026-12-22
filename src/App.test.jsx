import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const reply = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: async () => body });
const DEMAND = { totalJobs: 4, updatedAt: '2026-01-02T00:00:00Z', demand: [{ name: 'Docker', category: 'DevOps', count: 3, percentage: 75 }] };

function mockApi(overrides = {}) {
  const routes = {
    '/api/market-data': () => reply(DEMAND),
    '/api/jobs': () => reply([]),
    '/api/status': () => reply({ totalJobs: 4, lastIngestedAt: null }),
    ...overrides,
  };
  vi.stubGlobal('fetch', vi.fn((url) => routes[url.split('?')[0]]()));
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const enter = () => fireEvent.click(screen.getByRole('button', { name: /show market insights/i }));

test('onboarding leads to a dashboard built from API data', async () => {
  mockApi();
  render(<App />);
  enter();
  expect(await screen.findByText('75%')).toBeTruthy();
});

test('an API failure shows an error instead of placeholder numbers', async () => {
  mockApi({ '/api/market-data': () => reply({ error: 'Internal server error' }, 500) });
  render(<App />);
  enter();
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByText(/%/)).toBeNull();
});

test('corrupt saved state does not break the app', () => {
  localStorage.setItem('skilllens_filters_v2', '{not json');
  mockApi();
  render(<App />);
  expect(screen.getByRole('button', { name: /show market insights/i })).toBeTruthy();
});

test('the privacy page deletes stored resume text', async () => {
  localStorage.setItem('skilllens_onboarded_v2', 'true');
  localStorage.setItem('skilllens_resume', '"my resume"');
  window.location.hash = '#privacy';
  mockApi();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /delete my data/i }));
  expect(localStorage.getItem('skilllens_resume')).toBeNull();
  window.location.hash = '';
});

test('a fully ticked roadmap week renders', async () => {
  localStorage.setItem('skilllens_onboarded_v2', 'true');
  localStorage.setItem('skilllens_tab', '"roadmap"');
  localStorage.setItem('skilllens_tasks', JSON.stringify({ 'Docker-0': true, 'Docker-1': true, 'Docker-2': true }));
  mockApi();
  render(<App />);
  expect(screen.getByText('100%')).toBeTruthy();
});
