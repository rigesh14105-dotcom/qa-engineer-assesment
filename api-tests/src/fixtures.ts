import { test as base, expect } from '@playwright/test';
import { BookingClient } from './booking-client';
import { buildBooking } from './booking-factory';
import { env } from './env';
import type { Auth, Booking, CreatedBooking } from './types';

interface Fixtures {
  api: BookingClient;
  /** A valid token sent as a cookie, which is how the docs say to send it. */
  auth: Auth;
  /** Creates a booking and deletes it after the test, even when the test fails. */
  createBooking: (overrides?: Partial<Booking>) => Promise<CreatedBooking>;
  /** Registers an ID for deletion, for tests that create bookings by other routes. */
  cleanUp: (id: number) => void;
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  auth: async ({ api }, use) => {
    const res = await api.createToken({ username: env.username, password: env.password });
    const { token } = await res.json();
    expect(token, 'could not get an auth token').toBeTruthy();
    await use({ kind: 'cookie', token });
  },

  cleanUp: async ({ api }, use) => {
    const ids = new Set<number>();
    await use((id) => ids.add(id));
    for (const id of ids) {
      // 405 means the test already deleted it, which is fine.
      await api.delete(id, { kind: 'basic', username: env.username, password: env.password });
    }
  },

  createBooking: async ({ api, cleanUp }, use) => {
    await use(async (overrides = {}) => {
      const res = await api.create(buildBooking(overrides));
      expect(res.status(), 'test setup: create booking').toBe(200);
      const created: CreatedBooking = await res.json();
      cleanUp(created.bookingid);
      return created;
    });
  },
});

export { expect };
