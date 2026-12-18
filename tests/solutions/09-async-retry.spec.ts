import { test, expect } from '@playwright/test';

async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number,
  delayMs: number
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}

test('Parallel Promise.all requests and resilient retry for the API', async ({ request }) => {
  const runId = `run-${Date.now()}`;

  const [userRes, ordersRes] = await Promise.all([
    request.get('/api/users/me'),
    request.get('/api/orders'),
  ]);

  expect(userRes.status()).toBe(200);
  expect(ordersRes.status()).toBe(200);

  const healthStatus = await retry(
    async () => {
      const res = await request.get('/api/payments/health', {
        headers: { 'x-lab-run': runId },
      });
      if (res.status() !== 200) {
        throw new Error(`Unexpected healthcheck status: ${res.status()}`);
      }
      return res.status();
    },
    3,
    100
  );

  expect(healthStatus).toBe(200);
});
