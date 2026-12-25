import { request } from '@playwright/test';
import { env } from './env';

/**
 * Stop early if the API is down. Without this, tests marked as known failures would "pass"
 * during an outage, because any error counts as the expected failure.
 */
export default async function globalSetup() {
  const api = await request.newContext({ baseURL: env.baseUrl });
  let last = '';
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await api.get('/ping', { timeout: 15_000 });
      if (res.status() === 201) {
        await api.dispose();
        return;
      }
      last = `HTTP ${res.status()}`;
    } catch (error) {
      last = String(error).split('\n')[0];
    }
    await new Promise((resolve) => setTimeout(resolve, 2_000 * attempt));
  }
  await api.dispose();
  throw new Error(`Restful-Booker is not reachable at ${env.baseUrl} (last result: ${last})`);
}
