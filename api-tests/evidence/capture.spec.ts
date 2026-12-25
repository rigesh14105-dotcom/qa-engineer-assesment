import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Browser } from '@playwright/test';
import { test } from '../src/fixtures';
import { buildBooking } from '../src/booking-factory';
import { env } from '../src/env';

interface Call {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  url: string;
  body?: unknown;
  /** Sent as the "token" cookie. */
  token?: string;
}

/**
 * Sends the calls with fetch() from a real browser page, because Playwright only records page traffic in a HAR.
 * Also writes the same exchange as plain text, for reading without a HAR viewer.
 */
async function capture(browser: Browser, bug: string, steps: (send: (title: string, call: Call) => Promise<any>) => Promise<void>) {
  const folder = path.join(process.env.EVIDENCE_DIR ?? path.join(__dirname, '../../docs/evidence'), bug);
  mkdirSync(folder, { recursive: true });
  const lines = [`# ${bug} | ${env.baseUrl} | ${new Date().toISOString()}`];
  const context = await browser.newContext({
    baseURL: env.baseUrl,
    recordHar: { path: path.join(folder, 'network.har'), urlFilter: /\/(booking|auth)/, content: 'embed' },
  });
  const page = await context.newPage();
  await page.goto('/ping');

  await steps(async (title, call) => {
    await context.clearCookies();
    if (call.token) await context.addCookies([{ name: 'token', value: call.token, url: env.baseUrl }]);
    const result = await page.evaluate(async ({ method, url, body }) => {
      const response = await fetch(url, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: response.status, statusText: response.statusText, text: await response.text() };
    }, call);

    lines.push('', `## ${title}`, `> ${call.method} ${call.url}`);
    if (call.token) lines.push(`> Cookie: token=${call.token}`);
    if (call.body) lines.push(`> ${JSON.stringify(call.body)}`);
    lines.push(`< HTTP ${result.status} ${result.statusText}`, `< ${result.text}`);
    return result.text.startsWith('{') ? JSON.parse(result.text) : result.text;
  });

  await context.close(); // writes the HAR
  writeFileSync(path.join(folder, 'exchange.log'), `${lines.join('\n')}\n`);
}

test('BUG-API-01 "constructor" is accepted as a token', async ({ browser }) => {
  test.skip(!env.isLocal, 'Security probe: local copy only');
  await capture(browser, 'BUG-API-01', async (send) => {
    const { bookingid } = await send('Create a booking', { method: 'POST', url: '/booking', body: buildBooking() });
    const url = `/booking/${bookingid}`;
    await send('Control: an invalid token is refused', { method: 'PATCH', url, body: { firstname: 'Control' }, token: 'invalid' });
    await send('The word "constructor" is accepted as a token', { method: 'PATCH', url, body: { firstname: 'Bypassed' }, token: 'constructor' });
    await send('It can also delete the booking', { method: 'DELETE', url, token: 'constructor' });
    await send('The booking is gone', { method: 'GET', url });
  });
});

test('BUG-API-02 invalid dates are stored as 0NaN-aN-aN', async ({ browser, cleanUp }) => {
  await capture(browser, 'BUG-API-02', async (send) => {
    const body = buildBooking({ bookingdates: { checkin: 'not-a-date', checkout: '2027-13-45' } });
    const { bookingid } = await send('Create a booking with invalid dates', { method: 'POST', url: '/booking', body });
    cleanUp(bookingid);
    await send('Read it back', { method: 'GET', url: `/booking/${bookingid}` });
  });
});

test('BUG-API-07 PATCH of one date destroys the other', async ({ browser, cleanUp }) => {
  await capture(browser, 'BUG-API-07', async (send) => {
    const { token } = await send('Log in', { method: 'POST', url: '/auth', body: { username: env.username, password: env.password } });
    const { bookingid } = await send('Create a booking', { method: 'POST', url: '/booking', body: buildBooking() });
    cleanUp(bookingid);
    const url = `/booking/${bookingid}`;
    await send('Change only the checkin date', { method: 'PATCH', url, body: { bookingdates: { checkin: '2027-03-12' } }, token });
    await send('Read it back: the checkout date is lost', { method: 'GET', url });
  });
});
