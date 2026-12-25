import { randomBytes } from 'node:crypto';
import type { Booking } from './types';

/** A unique surname per booking, so name filters only ever match our own data. */
export function uniqueName(prefix: string): string {
  return `${prefix}${randomBytes(5).toString('hex')}`;
}

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Asha',
    lastname: uniqueName('QA'),
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-03-10', checkout: '2027-03-15' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
