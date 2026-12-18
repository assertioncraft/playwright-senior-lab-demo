import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Automated accessibility audit (A11y)', () => {
  test('The order form meets WCAG 2.1 AA without violations', async ({ page }) => {
    await page.goto('/checkout');

    const accessibilityResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .exclude('#external-support-chat')
      .analyze();

    expect(accessibilityResults.violations).toEqual([]);
  });

  test('Keyboard navigation and the focus indicator', async ({ page }) => {
    await page.goto('/checkout');

    await page.keyboard.press('Tab');
    const nameInput = page.getByLabel('Full name');
    await expect(nameInput).toBeFocused();

    await page.keyboard.press('Tab');
    const emailInput = page.getByLabel('Email address');
    await expect(emailInput).toBeFocused();
  });
});
