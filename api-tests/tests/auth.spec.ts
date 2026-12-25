import { test, expect } from '../src/fixtures';
import { buildBooking } from '../src/booking-factory';
import { env } from '../src/env';
import { knownBug } from '../src/known-bug';
import { expectSchema } from '../src/schema';
import type { Auth } from '../src/types';

test.describe('POST /auth', () => {
  test('valid credentials return a token that matches the schema', async ({ api }) => {
    const res = await api.createToken({ username: env.username, password: env.password });
    expect(res.status()).toBe(200);
    expectSchema('authToken', await res.json());
  });

  for (const [title, body] of [
    ['wrong password', { username: 'admin', password: 'wrong' }],
    ['unknown user', { username: 'nobody', password: 'password123' }],
    ['empty body', {}],
  ] as const) {
    test(`${title}: no token is issued and the reason is given`, async ({ api }) => {
      const res = await api.createToken(body);
      const json = await res.json();
      expect(json).not.toHaveProperty('token');
      expectSchema('authError', json);
    });
  }

  test('wrong credentials return 401', async ({ api }) => {
    knownBug('BUG-API-04');
    const res = await api.createToken({ username: 'admin', password: 'wrong' });
    expect(res.status()).toBe(401);
  });
});

test.describe('Auth on write calls', () => {
  test('token sent as a cookie is accepted', async ({ api, auth, createBooking }) => {
    const { bookingid } = await createBooking();
    const res = await api.patch(bookingid, { firstname: 'Cookie' }, auth);
    expect(res.status()).toBe(200);
    expect((await res.json()).firstname).toBe('Cookie');
  });

  test('Basic auth is accepted', async ({ api, createBooking }) => {
    const { bookingid } = await createBooking();
    const basic: Auth = { kind: 'basic', username: env.username, password: env.password };
    expect((await api.patch(bookingid, { firstname: 'Basic' }, basic)).status()).toBe(200);
  });

  // The docs only allow the cookie or Basic auth, so a real token in any other header must be refused.
  const rejected: Array<[string, (token: string) => Auth]> = [
    ['no credentials', () => ({ kind: 'none' })],
    ['invalid token', () => ({ kind: 'cookie', token: 'notarealtoken00' })],
    ['empty token', () => ({ kind: 'cookie', token: '' })],
    ['malformed token (valid token cut short)', (t) => ({ kind: 'cookie', token: t.slice(0, 8) })],
    ['valid token in an Authorization: Bearer header', (t) => ({ kind: 'header', name: 'Authorization', value: `Bearer ${t}` })],
    ['valid token in a "token" header', (t) => ({ kind: 'header', name: 'token', value: t })],
    ['wrong Basic credentials', () => ({ kind: 'basic', username: 'admin', password: 'wrong' })],
  ];

  for (const [title, makeAuth] of rejected) {
    test(`${title}: PUT, PATCH and DELETE return 403 and change nothing`, async ({ api, auth, createBooking }) => {
      const { bookingid, booking } = await createBooking();
      const bad = makeAuth(auth.kind === 'cookie' ? auth.token : '');

      expect((await api.update(bookingid, buildBooking(), bad)).status(), 'PUT').toBe(403);
      expect((await api.patch(bookingid, { firstname: 'Hacked' }, bad)).status(), 'PATCH').toBe(403);
      expect((await api.delete(bookingid, bad)).status(), 'DELETE').toBe(403);
      expect(await (await api.get(bookingid)).json()).toEqual(booking);
    });
  }

  test('the word "constructor" is not accepted as a token', async ({ api, createBooking }) => {
    test.skip(!env.isLocal, 'Security probe: only runs against our own local copy, never the public site');
    knownBug('BUG-API-01');
    const { bookingid } = await createBooking();
    const res = await api.patch(bookingid, { firstname: 'Bypassed' }, { kind: 'cookie', token: 'constructor' });
    expect(res.status()).toBe(403);
  });
});
