import type { APIResponse } from '@playwright/test';
import { test, expect } from '../src/fixtures';
import { uniqueName } from '../src/booking-factory';
import { knownBug } from '../src/known-bug';
import { expectSchema } from '../src/schema';

async function ids(res: APIResponse): Promise<number[]> {
  expect(res.status()).toBe(200);
  const body = await res.json();
  expectSchema('bookingIds', body);
  return body.map((entry: { bookingid: number }) => entry.bookingid);
}

test.describe('Filtered lists match the stored data', () => {
  test('a new booking is found by first name, last name and both', async ({ api, createBooking }) => {
    const firstname = uniqueName('Fn');
    const { bookingid, booking } = await createBooking({ firstname });

    expect(await ids(await api.list({ firstname }))).toEqual([bookingid]);
    expect(await ids(await api.list({ lastname: booking.lastname }))).toEqual([bookingid]);
    expect(await ids(await api.list({ firstname, lastname: booking.lastname }))).toEqual([bookingid]);
  });

  test('after an update, the new name matches and the old name does not', async ({ api, auth, createBooking }) => {
    const { bookingid, booking } = await createBooking();
    const lastname = uniqueName('Renamed');
    expect((await api.patch(bookingid, { lastname }, auth)).status()).toBe(200);

    expect(await ids(await api.list({ lastname }))).toEqual([bookingid]);
    expect(await ids(await api.list({ lastname: booking.lastname }))).toEqual([]);
  });

  test('a deleted booking is gone from GET, the name filter and the full list', async ({ api, auth, createBooking }) => {
    const { bookingid, booking } = await createBooking();
    expect((await api.delete(bookingid, auth)).status()).toBe(201);

    expect((await api.get(bookingid)).status()).toBe(404);
    expect(await ids(await api.list({ lastname: booking.lastname }))).toEqual([]);
    expect(await ids(await api.list())).not.toContain(bookingid);
  });
});

// Docs: "Return bookings that have a checkin/checkout date greater than or equal to the set date".
// The booking under test is 10 to 15 March 2027. Boundary values: the day before, the day itself, the day after.
test.describe('Date filters at the boundaries', () => {
  const stay = { checkin: '2027-03-10', checkout: '2027-03-15' };

  test('checkin filter: found the day before, not found the day after', async ({ api, createBooking }) => {
    const { bookingid, booking } = await createBooking({ bookingdates: stay });
    expect(await ids(await api.list({ lastname: booking.lastname, checkin: '2027-03-09' }))).toEqual([bookingid]);
    expect(await ids(await api.list({ lastname: booking.lastname, checkin: '2027-03-11' }))).toEqual([]);
  });

  test('checkin filter includes the exact checkin date', async ({ api, createBooking }) => {
    knownBug('BUG-API-05');
    const { bookingid, booking } = await createBooking({ bookingdates: stay });
    expect(await ids(await api.list({ lastname: booking.lastname, checkin: '2027-03-10' }))).toEqual([bookingid]);
  });

  test('checkout filter includes the exact checkout date', async ({ api, createBooking }) => {
    const { bookingid, booking } = await createBooking({ bookingdates: stay });
    expect(await ids(await api.list({ lastname: booking.lastname, checkout: '2027-03-15' }))).toEqual([bookingid]);
  });

  test('checkout filter returns bookings that end on or after the date', async ({ api, createBooking }) => {
    knownBug('BUG-API-05');
    const { bookingid, booking } = await createBooking({ bookingdates: stay });
    expect(await ids(await api.list({ lastname: booking.lastname, checkout: '2027-03-14' }))).toEqual([bookingid]);
  });
});

test.describe('Partial updates must not damage a booking', () => {
  test('changing only the checkin date keeps the checkout date', async ({ api, auth, createBooking }) => {
    knownBug('BUG-API-07');
    const { bookingid, booking } = await createBooking();
    const res = await api.patch(bookingid, { bookingdates: { checkin: '2027-03-12' } }, auth);
    expect(res.status()).toBe(200);
    expect((await (await api.get(bookingid)).json()).bookingdates).toEqual({
      checkin: '2027-03-12',
      checkout: booking.bookingdates.checkout,
    });
  });

  test('the booking ID cannot be changed by the client', async ({ api, auth, createBooking, cleanUp }) => {
    knownBug('BUG-API-08');
    const { bookingid } = await createBooking();
    const hijacked = 900_000_000 + Math.floor(Math.random() * 1_000_000);
    cleanUp(hijacked);
    await api.patch(bookingid, { bookingid: hijacked }, auth);
    expect((await api.get(bookingid)).status(), 'booking still exists under its own ID').toBe(200);
  });
});
