import { test, expect } from '../src/fixtures';
import { buildBooking } from '../src/booking-factory';
import { expectSchema } from '../src/schema';

test('GET /ping reports that the service is up', async ({ api }) => {
  expect((await api.ping()).status()).toBe(201); // 201, not 200, is what the docs specify
});

test.describe('Booking lifecycle', () => {
  test('create returns the ID and exactly the data that was sent', async ({ api, cleanUp }) => {
    const booking = buildBooking();
    const res = await api.create(booking);
    expect(res.status()).toBe(200);

    const body = await res.json();
    cleanUp(body.bookingid);
    expectSchema('createdBooking', body);
    expect(body.booking).toEqual(booking);
  });

  test('additionalneeds is optional', async ({ api, createBooking }) => {
    const { bookingid } = await createBooking({ additionalneeds: undefined });
    const body = await (await api.get(bookingid)).json();
    expectSchema('booking', body);
    expect(body).not.toHaveProperty('additionalneeds');
  });

  test('GET by ID returns the stored booking', async ({ api, createBooking }) => {
    const { bookingid, booking } = await createBooking();
    const res = await api.get(bookingid);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expectSchema('booking', body);
    expect(body).toEqual(booking);
  });

  test('PUT replaces every field and the change is saved', async ({ api, auth, createBooking }) => {
    const { bookingid } = await createBooking();
    const replacement = buildBooking({
      firstname: 'Bimala',
      totalprice: 999,
      depositpaid: false,
      bookingdates: { checkin: '2027-06-01', checkout: '2027-06-08' },
      additionalneeds: 'Late checkout',
    });

    const res = await api.update(bookingid, replacement, auth);
    expect(res.status()).toBe(200);
    expectSchema('booking', await res.json());
    expect(await (await api.get(bookingid)).json()).toEqual(replacement);
  });

  test('PATCH changes only the fields that were sent', async ({ api, auth, createBooking }) => {
    const { bookingid, booking } = await createBooking();
    const res = await api.patch(bookingid, { firstname: 'Chandra', totalprice: 321 }, auth);
    expect(res.status()).toBe(200);
    expect(await (await api.get(bookingid)).json()).toEqual({ ...booking, firstname: 'Chandra', totalprice: 321 });
  });

  test('DELETE removes the booking, and reading it then returns 404', async ({ api, auth, createBooking }) => {
    const { bookingid } = await createBooking();
    expect((await api.delete(bookingid, auth)).status()).toBe(201); // documented as 201
    expect((await api.get(bookingid)).status()).toBe(404);
  });
});
