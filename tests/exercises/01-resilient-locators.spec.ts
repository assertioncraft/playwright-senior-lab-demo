import { test, expect } from '@playwright/test';

// TASK 1 (Day 2): Refactor the legacy code below to Senior Playwright standards.
// Requirements:
// 1. Replace the XPath with semantic filtering `.filter({ hasText: 'Smartwatch Pro' })`.
// 2. Replace the text assertion on the cart badge with the web-first assertion `await expect(cartBadge).toHaveText('1')`.
// 3. Remove every `page.waitForTimeout(...)`.
test('adding a product to the cart - legacy code', async ({ page }) => {
  await page.goto('/shop');
  await page.waitForTimeout(3000); // ❌ Remove the artificial wait

  // ❌ Replace the brittle XPath:
  const legacyButton = page.locator('xpath=//article[contains(@class, "product-card")][2]//button[@type="submit"]');
  await legacyButton.click();

  await page.waitForTimeout(2000); // ❌ Remove the artificial wait

  // ❌ Replace the synchronous assertion:
  const badgeText = await page.locator('#cart-count-badge').textContent();
  expect(badgeText?.trim()).toBe('1');
});
