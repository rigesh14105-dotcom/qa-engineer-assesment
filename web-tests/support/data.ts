import { randomBytes } from 'node:crypto';

export function unique(prefix: string): string {
  return `${prefix}${randomBytes(4).toString('hex')}`;
}

/** YYYY-MM-DD, the given number of days from today. */
export function daysFromNow(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export interface Guest {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

export function buildGuest(overrides: Partial<Guest> = {}): Guest {
  return {
    firstname: 'Asha',
    lastname: unique('Guest'),
    email: 'qa.guest@example.com',
    phone: '01234567890',
    ...overrides,
  };
}
