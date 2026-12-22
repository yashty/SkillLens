import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, extractExperience, matchResume, canonicalSkill } from '../src/lib/skills.js';
import { htmlToText, classifyRole, classifyLocation, fetchBoard, inferRole } from '../src/lib/greenhouse.js';
import { loadConfig } from '../src/config.js';

const names = (text) => extractSkills(text).map((s) => s.name);

test('detects skills without matching ordinary English', () => {
  assert.deepEqual(names('We express ourselves, go to market next, and ship containers'), []);
  assert.deepEqual(names('Node.js, Express, PostgreSQL and Go'), ['Node.js', 'Express', 'PostgreSQL', 'Go']);
  assert.deepEqual(names('JavaScript'), ['JavaScript']);
});

test('detects concepts and avoids look-alikes', () => {
  assert.deepEqual(names('C++ and Scala for distributed systems with CI/CD'), ['C++', 'Scala', 'Distributed Systems', 'CI/CD']);
  assert.deepEqual(names('Spring 2027 internship. The rest of the team will spark ideas swiftly.'), []);
  assert.deepEqual(names('Java, Spring Boot and Apache Spark'), ['Java', 'Spring', 'Spark']);
});

test('canonicalises model output', () => {
  assert.equal(canonicalSkill('postgres').name, 'PostgreSQL');
  assert.equal(canonicalSkill('k8s').name, 'Kubernetes');
  assert.equal(canonicalSkill('Elixir').name, 'Elixir');
});

test('reads experience only when stated', () => {
  assert.equal(extractExperience('3+ years of professional experience'), 3);
  assert.equal(extractExperience('1-3 years experience required'), 1);
  assert.equal(extractExperience('We have been around for 10 years'), null);
});

test('scores a resume against demanded skills', () => {
  assert.deepEqual(matchResume('I use postgres and Docker', ['PostgreSQL', 'Docker', 'Go', 'Redis']), {
    score: 50, matchedSkills: ['PostgreSQL', 'Docker'], missingSkills: ['Go', 'Redis'],
  });
});

test('parses Greenhouse data', () => {
  assert.equal(htmlToText('&lt;p&gt;Node &amp;amp; Redis&lt;/p&gt;'), 'Node & Redis');
  assert.equal(classifyRole('Senior Back-End Engineer'), 'backend');
  assert.equal(classifyRole('Full Stack Developer'), 'fullstack');
  assert.equal(classifyRole('Account Executive'), null);
  assert.deepEqual(classifyLocation('Remote, US'), { region: 'US', isRemote: true });
  assert.deepEqual(classifyLocation('Bengaluru, India'), { region: 'India', isRemote: false });
  for (const us of ['Mountain View, California', 'Bellevue, Washington', 'NYC, Sea, SF, Tor']) {
    assert.equal(classifyLocation(us).region, 'US', us);
  }
  assert.equal(classifyLocation('Toronto, Ontario, Canada').region, 'Other');
});

test('infers a role for generic titles only when the description is clear', () => {
  const title = 'Software Engineer - Platform';
  assert.equal(inferRole(title, 'Go and PostgreSQL'), 'backend');
  assert.equal(inferRole(title, 'React with Redux'), 'frontend');
  assert.equal(inferRole(title, 'React, Python and Redis'), 'fullstack');
  assert.equal(inferRole(title, 'Kubernetes and AWS'), null);
  assert.equal(inferRole('Software Engineer - Machine Learning', 'Python and Go'), null);
  assert.equal(inferRole('Support Engineer', 'Python and Go'), null);
});

test('a failing board throws instead of returning made-up jobs', async () => {
  await assert.rejects(fetchBoard('x', { fetchImpl: async () => ({ ok: false, status: 404 }) }), /404/);
});

test('rejects weak admin tokens and unsafe board names', () => {
  assert.throws(() => loadConfig({ ADMIN_TOKEN: 'short' }), /ADMIN_TOKEN/);
  assert.deepEqual(loadConfig({ GREENHOUSE_BOARDS: 'ok,../evil' }).boards, ['ok']);
});
