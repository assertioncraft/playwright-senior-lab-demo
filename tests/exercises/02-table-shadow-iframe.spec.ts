import { test, expect } from '@playwright/test';

// TASK 2 (Day 2): Dynamic table, Shadow DOM and a nested <iframe>
// Sandbox: http://127.0.0.1:4173/invoices
test('Paying an invoice from a dynamic table, Shadow DOM and iframe', async ({ page }) => {
  await page.goto('/invoices');

  // 1. Find the table row containing "Invoice #INV-2026" without .nth() and XPath:
  // TODO: const invoiceRow = ...

  // 2. Click the "Details" button inside the filtered row:
  // TODO: ...

  // 3. Type the discount code "VIP-2026" into the field inside the Shadow DOM (label "Discount code"):
  // TODO: ...

  // 4. Switch to the "Payment gateway" iframe with page.frameLocator(...) and click "Confirm transaction":
  // TODO: const paymentFrame = ...

  // 5. Verify with a web-first assertion that the invoice row now contains the status "PAID":
  // TODO: ...
});
