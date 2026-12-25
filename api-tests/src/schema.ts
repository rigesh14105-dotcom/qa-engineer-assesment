import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { expect } from '@playwright/test';
import booking from '../schemas/booking.schema.json';
import createdBooking from '../schemas/created-booking.schema.json';
import bookingIds from '../schemas/booking-ids.schema.json';
import authToken from '../schemas/auth-token.schema.json';
import authError from '../schemas/auth-error.schema.json';

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
ajv.addSchema(booking);

const validators = {
  booking: ajv.getSchema(booking.$id)!,
  createdBooking: ajv.compile(createdBooking),
  bookingIds: ajv.compile(bookingIds),
  authToken: ajv.compile(authToken),
  authError: ajv.compile(authError),
};

export function expectSchema(name: keyof typeof validators, body: unknown): void {
  const validate = validators[name];
  const valid = validate(body);
  expect(valid, `${name} schema: ${ajv.errorsText(validate.errors)}\nBody: ${JSON.stringify(body)}`).toBe(true);
}
