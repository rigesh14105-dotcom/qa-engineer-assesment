import { test, expect } from '../src/fixtures';
import { buildBooking } from '../src/booking-factory';
import { knownBug } from '../src/known-bug';
import cases from '../data/invalid-bookings.json';

interface InvalidCase {
  title: string;
  bug: string;
  remove?: string;
  override?: Record<string, unknown>;
}

// Data-driven: add a row to data/invalid-bookings.json to add a test.
test.describe('POST /booking rejects invalid data with 400', () => {
  for (const { title, bug, remove, override } of cases as InvalidCase[]) {
    test(title, async ({ api, cleanUp }) => {
      knownBug(bug);
      const body: Record<string, unknown> = { ...buildBooking(), ...override };
      if (remove) delete body[remove];

      const res = await api.create(body);
      const text = await res.text();
      if (res.status() === 200) cleanUp(JSON.parse(text).bookingid);
      await test.info().attach('actual response', { body: `HTTP ${res.status()}\n${text}`, contentType: 'text/plain' });

      expect(res.status()).toBe(400);
    });
  }
});

test.describe('Error paths that work correctly', () => {
  test('malformed JSON returns 400', async ({ api }) => {
    expect((await api.createRaw('{"firstname": ')).status()).toBe(400);
  });

  test('PUT with missing fields returns 400 and changes nothing', async ({ api, auth, createBooking }) => {
    const { bookingid, booking } = await createBooking();
    expect((await api.update(bookingid, { firstname: 'Only' }, auth)).status()).toBe(400);
    expect(await (await api.get(bookingid)).json()).toEqual(booking);
  });

  for (const id of ['999999999', 'abc', '-1']) {
    test(`GET /booking/${id} returns 404`, async ({ api }) => {
      expect((await api.get(id)).status()).toBe(404);
    });
  }

  test('writing to a booking that does not exist returns 405', async ({ api, auth }) => {
    // 404 would be the usual choice. The docs do not say, so this is recorded as current behaviour, not a bug.
    expect((await api.update(999_999_999, buildBooking(), auth)).status(), 'PUT').toBe(405);
    expect((await api.patch(999_999_999, { firstname: 'Nobody' }, auth)).status(), 'PATCH').toBe(405);
    expect((await api.delete(999_999_999, auth)).status(), 'DELETE').toBe(405);
  });

  test('an unsupported Accept header returns 418', async ({ api, createBooking }) => {
    const { bookingid } = await createBooking();
    expect((await api.get(bookingid, { Accept: 'text/plain' })).status()).toBe(418);
  });
});

test.describe('Server errors', () => {
  test('an invalid date in the list filter returns 400, not 500', async ({ api }) => {
    knownBug('BUG-API-03');
    const res = await api.list({ checkin: 'not-a-date' });
    await test.info().attach('actual status', { body: `HTTP ${res.status()}`, contentType: 'text/plain' });
    expect(res.status()).toBe(400);
  });
});
