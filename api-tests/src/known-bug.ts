import { test } from '@playwright/test';

/**
 * Marks a test as a known failure and links it to its bug report.
 * The test still runs and still asserts the CORRECT behaviour. While the bug exists it is reported as
 * an expected failure, so the build stays green. Once the bug is fixed the test starts passing, and
 * Playwright turns the build red ("expected to fail, but passed") so that we remove the marker.
 * Set STRICT=1 to see the real failures instead.
 */
export function knownBug(id: string): void {
  test.info().annotations.push({
    type: 'known bug',
    description: `${id} - see docs/05-bug-reports.md#${id.toLowerCase()}`,
  });
  if (process.env.STRICT !== '1') test.fail(true, id);
}
