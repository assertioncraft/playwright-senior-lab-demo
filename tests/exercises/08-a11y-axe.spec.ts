import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// TASK 8 (Day 2): Accessibility Testing (A11y) with AxeBuilder & the focus ring
// Sandbox: http://127.0.0.1:4173/checkout
test.describe('Automated accessibility audit (A11y)', () => {
  test('The order form meets WCAG 2.1 AA without violations', async ({ page }) => {
    await page.goto('/checkout');

    // TODO: Create new AxeBuilder({ page }), add withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    // and .exclude('#external-support-chat'), run .analyze() and check violations === []
    expect(AxeBuilder).toBeDefined();
  });

  test('Keyboard navigation and the focus indicator', async ({ page }) => {
    await page.goto('/checkout');

    // TODO: Press 'Tab' with page.keyboard.press('Tab') and check toBeFocused()
    // on the 'Full name' and 'Email address' fields
  });
});
