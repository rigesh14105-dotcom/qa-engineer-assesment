// Smoke test: 5 virtual users for 1 minute, each repeating a full booking journey.
// Start the app first:  docker compose -f perf/docker-compose.yml up -d --wait
// Then run:             k6 run perf/smoke.js
import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3001';
if (!/^https?:\/\/(localhost|127\.0\.0\.1|restful-booker)(:|\/|$)/.test(BASE_URL)) {
  throw new Error(`Refusing to send load to ${BASE_URL}: this test may only run against a local copy.`);
}

export const options = {
  vus: Number(__ENV.VUS || 5),
  duration: __ENV.DURATION || '1m',
  thresholds: {
    http_req_duration: ['p(95)<500'], // milliseconds
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'], // a fast wrong answer is still a failure
  },
};

const json = { headers: { 'Content-Type': 'application/json', Accept: 'application/json' } };

/** Runs once. The token is shared by all users, as it would be for one admin session. */
export function setup() {
  const res = http.post(`${BASE_URL}/auth`, JSON.stringify({ username: 'admin', password: 'password123' }), json);
  return { token: res.json('token') };
}

export default function ({ token }) {
  const auth = { headers: { ...json.headers, Cookie: `token=${token}` } };
  const lastname = `Load${__VU}x${__ITER}`;
  let id;

  group('create', () => {
    const body = {
      firstname: 'Perf',
      lastname,
      totalprice: 100,
      depositpaid: true,
      bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    };
    const res = http.post(`${BASE_URL}/booking`, JSON.stringify(body), json);
    check(res, { 'create: 200 with an id': (r) => r.status === 200 && r.json('bookingid') > 0 });
    id = res.json('bookingid');
  });

  group('read', () => {
    const res = http.get(`${BASE_URL}/booking/${id}`, { ...json, tags: { name: 'GET /booking/:id' } });
    check(res, { 'read: right booking': (r) => r.status === 200 && r.json('lastname') === lastname });
  });

  group('search', () => {
    const res = http.get(`${BASE_URL}/booking?lastname=${lastname}`, { ...json, tags: { name: 'GET /booking?lastname' } });
    check(res, { 'search: exactly one match': (r) => r.status === 200 && r.json().length === 1 });
  });

  group('delete', () => {
    const res = http.del(`${BASE_URL}/booking/${id}`, null, { ...auth, tags: { name: 'DELETE /booking/:id' } });
    check(res, { 'delete: 201': (r) => r.status === 201 });
  });

  sleep(1); // think time
}

export function handleSummary(data) {
  const m = data.metrics;
  const passed = Object.values(m).every((metric) => Object.values(metric.thresholds || {}).every((t) => t.ok));
  const ms = (value) => `${value.toFixed(1)} ms`;
  const text = [
    '',
    '| Measure | Result | Threshold |',
    '| --- | --- | --- |',
    `| Requests | ${m.http_reqs.values.count} (${m.http_reqs.values.rate.toFixed(1)} per second) | - |`,
    `| p95 response time | ${ms(m.http_req_duration.values['p(95)'])} | under 500 ms |`,
    `| Median / slowest | ${ms(m.http_req_duration.values.med)} / ${ms(m.http_req_duration.values.max)} | - |`,
    `| Failed requests | ${(m.http_req_failed.values.rate * 100).toFixed(2)}% | under 1% |`,
    `| Checks passed | ${(m.checks.values.rate * 100).toFixed(2)}% | over 99% |`,
    `| **Overall** | **${passed ? 'PASS' : 'FAIL'}** | |`,
    '',
  ].join('\n');
  return { stdout: text, 'reports/k6-summary.md': text, 'reports/k6-summary.json': JSON.stringify(data, null, 2) };
}
