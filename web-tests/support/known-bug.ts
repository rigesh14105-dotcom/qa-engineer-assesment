import { test } from '@playwright/test';

/** Same policy as the API suite: assert the correct behaviour, expect it to fail, link the bug report. */
export function knownBug(id: string): void {
  test.info().annotations.push({
    type: 'known bug',
    description: `${id} - see docs/05-bug-reports.md#${id.toLowerCase()}`,
  });
  if (process.env.STRICT !== '1') test.fail(true, id);
}
