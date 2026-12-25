import { test, expect } from '../support/fixtures';
import { buildGuest, daysFromNow } from '../support/data';
import { admin } from '../support/env';
import { knownBug } from '../support/known-bug';

// Regression checks for reported bugs. Each one asserts the CORRECT behaviour, so it is expected to fail
// until the bug is fixed. Run with STRICT=1 to see the real failures.

test('BUG-WEB-01: dates that are already taken show a clear message', async ({ reservation, platform, room }) => {
  knownBug('BUG-WEB-01');
  const [checkin, checkout] = [daysFromNow(60), daysFromNow(62)];
  await platform.book(room.roomid, buildGuest(), checkin, checkout);

  await reservation.goto(room.roomid, checkin, checkout);
  await reservation.openGuestForm();
  await reservation.submitGuest(buildGuest());
  await expect(reservation.errors).toBeVisible({ timeout: 8_000 });
});

test('BUG-WEB-02: reversed dates never produce a negative price', async ({ reservation, room }) => {
  knownBug('BUG-WEB-02');
  await reservation.goto(room.roomid, daysFromNow(75), daysFromNow(70));
  await expect(reservation.priceLine('Total')).not.toContainText('-', { timeout: 5_000 });
});

test('BUG-WEB-03: the price matches the nights that are booked', async ({ reservation, room }) => {
  knownBug('BUG-WEB-03');
  const [checkin, checkout] = [daysFromNow(90), daysFromNow(95)];
  await reservation.goto(room.roomid, checkin, checkout);
  await reservation.clickCalendarDay(17);
  const total = await reservation.priceLine('Total').innerText();

  await reservation.openGuestForm();
  await reservation.submitGuest(buildGuest());
  await expect(reservation.bookingCard).toContainText(`${checkin} - ${checkout}`);
  expect(total, '5 nights x £120 + £40 fees').toBe('£640');
});

test('BUG-WEB-04: a new room is listed on the home page', async ({ home, platform, room }) => {
  const position = (await platform.rooms()).findIndex((candidate) => candidate.roomid === room.roomid);
  test.skip(position < 3, 'Fewer than 3 other rooms exist right now, so the bug cannot show');
  knownBug('BUG-WEB-04');
  await home.goto();
  await expect(home.bookLinkFor(room.roomid)).toBeVisible({ timeout: 5_000 });
});

test('BUG-WEB-07: a room that does not exist shows a "not found" message', async ({ page }) => {
  knownBug('BUG-WEB-07');
  await page.goto(`/reservation/999999?checkin=${daysFromNow(30)}&checkout=${daysFromNow(31)}`);
  await expect(page.getByText(/not found|no longer available|does not exist/i)).toBeVisible({ timeout: 8_000 });
});

test('BUG-WEB-10: the login token stops working after logout', async ({ page, adminPage, isMobile }) => {
  test.skip(isMobile, 'The logout button cannot be reached on a phone (BUG-WEB-05)');
  knownBug('BUG-WEB-10');
  await adminPage.goto();
  await adminPage.login(admin.username, admin.password);
  await expect(adminPage.roomsLink).toBeVisible();
  const token = (await page.context().cookies()).find((cookie) => cookie.name === 'token')!.value;

  await adminPage.logoutButton.click();
  await page.waitForURL((url) => url.pathname === '/');
  const check = await page.request.post('/ui-api/auth/validate', { data: { token } });
  expect(check.status()).not.toBe(200);
});

test.describe('In Nepal (UTC+5:45), early in the morning', () => {
  test.use({ timezoneId: 'Asia/Kathmandu' });

  test('BUG-WEB-09: the availability search uses the date on screen', async ({ page, home }) => {
    knownBug('BUG-WEB-09');
    await page.clock.setFixedTime(new Date('2027-01-19T21:30:00Z')); // 03:15 on 20 January in Kathmandu
    await home.goto();
    await expect(home.checkinInput).toHaveValue('20/01/2027');
    expect((await home.searchAvailability()).searchParams.get('checkin')).toBe('2027-01-20');
  });
});
