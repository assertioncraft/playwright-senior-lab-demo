import { test, expect } from '@playwright/test';

// TASK 9 (Day 13): TypeScript Async — Promise.all & a Retry Helper with a Fixed Delay
// Sandbox: GET /api/users/me, GET /api/orders, GET /api/payments/health
async function retry<T>(
  _fn: () => Promise<T>,
  _maxAttempts: number,
  _delayMs: number
): Promise<T> {
  // TODO: Implement the attempt loop, try/catch (error: unknown),
  // the delay with new Promise((resolve) => setTimeout(resolve, delayMs)) and throw lastError
  throw new Error('Not implemented');
}

test('Parallel Promise.all requests and resilient retry for the API', async ({ request }) => {
  // TODO: Fetch /api/users/me and /api/orders in parallel with Promise.all
  // TODO: Call /api/payments/health (with the 'x-lab-run' header) through retry(..., 3, 100) and check status 200
  expect(request).toBeDefined();
  expect(retry).toBeDefined();
});
