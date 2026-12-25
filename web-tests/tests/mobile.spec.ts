import { test, expect } from '../support/fixtures';
import { knownBug } from '../support/known-bug';

test('BUG-WEB-05: the admin menu opens on a phone screen', async ({ adminPage }) => {
  knownBug('BUG-WEB-05');
  await adminPage.goto();
  await adminPage.menuToggle.click();
  await expect(adminPage.frontPageLink).toBeVisible({ timeout: 5_000 });
});
