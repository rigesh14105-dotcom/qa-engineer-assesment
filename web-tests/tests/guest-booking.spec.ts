import { test, expect } from '../support/fixtures';
import { buildGuest, daysFromNow, type Guest } from '../support/data';

const checkin = daysFromNow(30);
const checkout = daysFromNow(33);

test('Guest books a room with valid details and sees the confirmation', async ({ reservation, room }) => {
  await reservation.goto(room.roomid, checkin, checkout);
  await expect(reservation.roomTitle).toHaveText('Double Room');

  // 3 nights x £120, plus £25 cleaning and £15 service.
  await expect(reservation.priceLine('nights')).toHaveText('£360');
  await expect(reservation.priceLine('Total')).toHaveText('£400');

  await reservation.openGuestForm();
  await reservation.submitGuest(buildGuest());

  await expect(reservation.confirmation).toBeVisible();
  await expect(reservation.bookingCard).toContainText(`${checkin} - ${checkout}`);
});

// Boundary values taken from the messages: first name 3-18, last name 3-30, phone 11-21 characters.
const invalidGuests: Array<[string, Partial<Guest>, string]> = [
  ['first name of 2 characters (minimum is 3)', { firstname: 'Al' }, 'size must be between 3 and 18'],
  ['first name of 19 characters (maximum is 18)', { firstname: 'A'.repeat(19) }, 'size must be between 3 and 18'],
  ['last name of 2 characters (minimum is 3)', { lastname: 'Li' }, 'size must be between 3 and 30'],
  ['email without an @', { email: 'not-an-email' }, 'must be a well-formed email address'],
  ['phone of 10 digits (minimum is 11)', { phone: '0123456789' }, 'size must be between 11 and 21'],
];

test.describe('Booking form shows a validation error for', () => {
  for (const [title, invalid, message] of invalidGuests) {
    test(title, async ({ reservation, room }) => {
      await reservation.goto(room.roomid, checkin, checkout);
      await reservation.openGuestForm();
      await reservation.submitGuest(buildGuest(invalid));

      await expect(reservation.errorItems).toHaveText([message]);
      await expect(reservation.confirmation).toBeHidden();
    });
  }
});
