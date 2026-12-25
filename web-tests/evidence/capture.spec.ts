import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Browser, BrowserContextOptions, Page } from '@playwright/test';
import { test, expect } from '../support/fixtures';
import { buildGuest, daysFromNow } from '../support/data';
import { admin } from '../support/env';
import { AdminPage } from '../pages/admin.page';
import { HomePage } from '../pages/home.page';
import { ReservationPage } from '../pages/reservation.page';

const outputRoot = process.env.EVIDENCE_DIR ?? path.join(__dirname, '../../docs/evidence');

/** Runs the steps in a fresh browser context and saves what the browser saw. */
async function capture(
  browser: Browser,
  baseURL: string,
  bug: string,
  steps: (page: Page) => Promise<void>,
  options: BrowserContextOptions = {},
): Promise<void> {
  const folder = path.join(outputRoot, bug);
  mkdirSync(folder, { recursive: true });
  const log: string[] = [`# ${bug} | ${baseURL} | ${new Date().toISOString()} | ${browser.browserType().name()} ${browser.version()}`];

  const context = await browser.newContext({
    baseURL,
    ...options,
    // Only the API calls: small enough to read, and enough to show the fault.
    recordHar: { path: path.join(folder, 'network.har'), urlFilter: /\/(ui-api|api)\//, content: 'embed' },
  });
  const page = await context.newPage();
  page.on('console', (message) => log.push(`[console.${message.type()}] ${message.text()}`));
  page.on('pageerror', (error) => log.push(`[page error] ${error.stack ?? error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) log.push(`[http ${response.status()}] ${response.request().method()} ${response.url()}`);
  });

  try {
    await steps(page);
    await page.screenshot({ path: path.join(folder, 'screenshot.png') });
  } finally {
    await context.close(); // writes the HAR
    writeFileSync(path.join(folder, 'console.log'), `${log.join('\n')}\n`);
  }
}

test('BUG-WEB-01 double booking crashes the page', async ({ browser, baseURL, platform, room }) => {
  const [checkin, checkout] = [daysFromNow(60), daysFromNow(62)];
  await platform.book(room.roomid, buildGuest(), checkin, checkout);
  await capture(browser, baseURL!, 'BUG-WEB-01', async (page) => {
    const reservation = new ReservationPage(page);
    await reservation.goto(room.roomid, checkin, checkout);
    await reservation.openGuestForm();
    await reservation.submitGuest(buildGuest());
    await expect(reservation.bookingCard).toBeHidden(); // the whole page is replaced by an error screen
  });
});

test('BUG-WEB-03 price does not match the nights booked', async ({ browser, baseURL, room }) => {
  await capture(browser, baseURL!, 'BUG-WEB-03', async (page) => {
    const reservation = new ReservationPage(page);
    await reservation.goto(room.roomid, daysFromNow(90), daysFromNow(95));
    await reservation.clickCalendarDay(17);
    await reservation.openGuestForm();
    await page.screenshot({ path: path.join(outputRoot, 'BUG-WEB-03', 'price-before-booking.png') });
    await reservation.submitGuest(buildGuest());
    await expect(reservation.confirmation).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
  });
});

test('BUG-WEB-04 new room is missing from the home page', async ({ browser, baseURL, room }) => {
  await capture(browser, baseURL!, 'BUG-WEB-04', async (page) => {
    const home = new HomePage(page);
    await home.goto();
    await page.locator('#rooms').scrollIntoViewIfNeeded();
  });
});

test('BUG-WEB-09 availability search uses the previous day', async ({ browser, baseURL }) => {
  await capture(
    browser,
    baseURL!,
    'BUG-WEB-09',
    async (page) => {
      await page.clock.setFixedTime(new Date('2027-01-19T21:30:00Z'));
      const home = new HomePage(page);
      await home.goto();
      await home.searchAvailability();
      await home.checkinInput.scrollIntoViewIfNeeded();
    },
    { timezoneId: 'Asia/Kathmandu' },
  );
});

test('BUG-WEB-10 logout fails and the token stays valid', async ({ browser, baseURL }) => {
  await capture(browser, baseURL!, 'BUG-WEB-10', async (page) => {
    const adminPage = new AdminPage(page);
    await adminPage.goto();
    await adminPage.login(admin.username, admin.password);
    await expect(adminPage.roomsLink).toBeVisible();
    const token = (await page.context().cookies()).find((cookie) => cookie.name === 'token')!.value;
    await adminPage.logoutButton.click();
    await page.waitForURL((url) => url.pathname === '/');
    // Ask from inside the page so that the call is recorded in the HAR.
    await page.evaluate(
      (value) => fetch('/ui-api/auth/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: value }) }),
      token,
    );
  });
});
