import { test as setup, expect } from '@playwright/test';

// TASK 6 (Day 6): Authentication with storageState & the API context
// Sandbox: POST /api/auth/login and GET /login -> /admin
const adminAuthFile = 'playwright/.auth/admin.json';

setup('Preparing the administrator session', async ({ page, request }) => {
  // TODO:
  // 1. Send POST /api/auth/login with { email: 'admin@company.com', password: process.env.ADMIN_PASSWORD || 'Secret123!' }
  // 2. Check response.ok() and read { token }
  // 3. Open /login, save auth_token in localStorage and call page.context().storageState({ path: adminAuthFile })
  expect(page).toBeDefined();
  expect(request).toBeDefined();
});
