import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures';
import { knownBug } from '../support/known-bug';
import { daysFromNow } from '../support/data';

const pages = [
  { name: 'home page', path: '/', ready: '.room-card' },
  {
    name: 'reservation page',
    path: `/reservation/1?checkin=${daysFromNow(30)}&checkout=${daysFromNow(32)}`,
    ready: '#doReservation',
  },
];

for (const { name, path, ready } of pages) {
  test(`${name} has no serious or critical WCAG 2.1 A/AA violations`, async ({ page }) => {
    knownBug('BUG-WEB-08');
    await page.goto(path);
    await page.locator(ready).first().waitFor();

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    await test.info().attach('axe-violations.json', {
      body: JSON.stringify(violations, null, 2),
      contentType: 'application/json',
    });
    const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(blocking.map((v) => `${v.impact}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  });
}
