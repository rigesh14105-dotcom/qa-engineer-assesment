import { test, expect } from '../support/fixtures';
import { unique } from '../support/data';

const valid = {
  name: 'Asha Rai',
  email: 'asha.rai@example.com',
  phone: '01234567890',
  subject: 'Late arrival',
  message: 'We land at 11 pm. Can we still check in that evening?',
};

test('Contact form submits and shows the thank-you message', async ({ home }) => {
  const subject = unique('Late arrival ');
  await home.goto();
  await home.sendMessage({ ...valid, subject });
  await expect(home.contactSection).toContainText(`Thanks for getting in touch ${valid.name}!`);
  await expect(home.contactSection).toContainText(subject);
});

test('Contact form shows an error for each field that is out of range', async ({ home }) => {
  await home.goto();
  await home.sendMessage({ ...valid, phone: '123', subject: 'Hi', message: 'Too short' });
  // The server returns the errors in no fixed order, so check them one by one.
  await expect(home.contactErrors).toHaveCount(3);
  await expect(home.contactSection).toContainText('Phone must be between 11 and 21 characters.');
  await expect(home.contactSection).toContainText('Subject must be between 5 and 100 characters.');
  await expect(home.contactSection).toContainText('Message must be between 20 and 2000 characters.');
});
