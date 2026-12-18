import { test as setup, expect } from '@playwright/test';

const adminAuthFile = 'playwright/.auth/admin.json';

setup('Preparing the administrator session', async ({ page, request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: 'admin@company.com',
      password: process.env.ADMIN_PASSWORD || 'Secret123!',
    },
  });

  expect(response.ok()).toBeTruthy();
  const { token } = await response.json();

  await page.goto('/login');
  await page.evaluate((jwt) => {
    localStorage.setItem('auth_token', jwt);
  }, token);

  await page.context().storageState({ path: adminAuthFile });
});
