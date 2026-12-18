import { CodingChallenge } from '../types';

// Demo edition: only the labs of the demo days.
export const CODING_CHALLENGES: CodingChallenge[] = [
{
  "id": "challenge-resilient-locators",
  "title": "Task 1 (Day 2): Refactoring Brittle Locators (Refactor XPath/CSS)",
  "category": "Resilient Locators",
  "level": "Senior",
  "sprintDay": 2,
  "sprintDayTitle": "Day 2: Resilient Locators & Auto-waiting",
  "estimatedTimeMinutes": 12,
  "description": "You inherited a test from the old team with extremely brittle XPath selectors and CSS classes. Refactor it according to Playwright best practices using `getByRole`, `filter({ hasText })` and dynamic assertions on the element count, and remove the artificial pauses.",
  "interviewContext": "A typical live coding task: the interviewer hands you a piece of Selenium code and asks you to turn it into modern, idiomatic Playwright TypeScript code.",
  "requirements": [
    "Replace `//div[@class=\"product-card\"][2]//button` with semantic filtering `.filter({ hasText: \"Smartwatch Pro\" })`.",
    "Replace the assertion on the cart text with the assertion `expect(cartBadge).toHaveText(\"1\")`.",
    "Remove all `page.waitForTimeout()` calls.",
    "Use `{ page }` destructuring and clean locator naming."
  ],
  "starterCode": "import { test, expect } from '@playwright/test';\n\n// ❌ CODE TO REFACTOR:\ntest('adding a product to the cart - legacy code', async ({ page }) => {\n  await page.goto('/shop');\n  await page.waitForTimeout(3000); // Waiting for the page to load\n\n  // Clicking the second product in the list\n  const legacyButton = page.locator('xpath=//div[contains(@class, \"card\")][2]//button[@type=\"submit\"]');\n  await legacyButton.click();\n\n  await page.waitForTimeout(2000); // Waiting for the cart animation\n\n  // Checking the number in the cart\n  const badgeText = await page.locator('#cart-count-badge > span').textContent();\n  expect(badgeText?.trim()).toBe('1');\n});",
  "solutionCode": "import { test, expect } from '@playwright/test';\n\ntest('adding a product to the cart - modern Playwright', async ({ page }) => {\n  await page.goto('/shop');\n\n  // Finding the specific product through the AOM and text filtering:\n  const productCard = page\n    .getByRole('article')\n    .filter({ hasText: 'Smartwatch Pro' });\n\n  // Clicking the button inside the filtered card (auto-waiting handles loading):\n  await productCard\n    .getByRole('button', { name: 'Add to cart' })\n    .click();\n\n  // A web-first assertion with automatic retrying (no artificial pauses):\n  const cartBadge = page.getByTestId('cart-count-badge');\n  await expect(cartBadge).toHaveText('1');\n});",
  "solutionExplanation": "Benefits of the refactored code:\n1. Removing `waitForTimeout` completely – the test runs 5 seconds faster and is not sensitive to network delays.\n2. Using `.filter({ hasText: \"...\" })` makes the test independent of the product order in the database (the second product could change after a new item is added).\n3. Replacing `await textContent()` and `expect().toBe()` with `await expect(cartBadge).toHaveText(\"1\")`, which has built-in retrying until the asynchronous cart animation finishes.",
  "validationRules": [
    { id: "no-xpath", label: "No XPath selectors at all", check: code=>({passed:!code.toLowerCase().includes("xpath=")&&!code.includes("//div"),feedback:"Remove all XPath selectors \u2013 replace them with `getByRole` and `.filter()`."}) },
    { id: "no-timeouts", label: "Removing `waitForTimeout`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");const hasTimeout=/\.waitForTimeout\s*\(/.test(cleanCode)||/\bwaitForTimeout\s*\(/.test(cleanCode);return{passed:!hasTimeout,feedback:"Remove the `page.waitForTimeout(...)` call."}} },
    { id: "has-filter", label: "Using `.filter()` to pick the product", check: code=>({passed:/\.filter\s*\(/i.test(code),feedback:"Use `.filter({ hasText: ... })` to find the product card."}) },
    { id: "has-havetext", label: "The web-first `toHaveText` assertion on the cart", check: code=>({passed:/expect\([\s\S]*?\)\.toHaveText\s*\(/i.test(code),feedback:"Use `await expect(locator).toHaveText('1')` instead of reading the text into a string."}) }
  ]
},
{
  "id": "challenge-table-shadow-iframe",
  "title": "Task 2 (Day 2): Dynamic Table, Shadow DOM & iframe (frameLocator)",
  "category": "Tables, Shadow DOM & Frames",
  "level": "Senior",
  "sprintDay": 2,
  "sprintDayTitle": "Day 2: Resilient Locators & Auto-waiting",
  "estimatedTimeMinutes": 18,
  "description": "A classic Senior live coding task: the page has a dynamically sorted invoices table, a coupon form hidden inside a Web Component (Shadow DOM) and a payment gateway widget embedded in a nested <iframe>. Write a stable test without `.nth()` indexes, without `xpath` and without `page.waitForTimeout`.",
  "interviewContext": "According to interview reports, handling dynamic tables, Shadow DOM and iframes is the most frequently asked practical UI scenario in coding rounds.",
  "requirements": [
    "Find the invoice row `\"Invoice #INV-2026\"` in the table using `page.getByRole(\"row\").filter({ hasText: \"Invoice #INV-2026\" })` (no `.nth()` and no XPath).",
    "Inside the filtered row click the `\"Details\"` button (`getByRole(\"button\", { name: \"Details\" })`).",
    "Type the discount code `\"VIP-2026\"` into the field inside the Shadow DOM (use `getByLabel` or `getByPlaceholder` — Playwright automatically pierces `#shadow-root`).",
    "Create a handle to the payment frame with `page.frameLocator('iframe[title=\"Payment gateway\"]')` and click the `\"Confirm transaction\"` button inside it.",
    "Verify with the web-first assertion `await expect(invoiceRow).toContainText(\"PAID\")` (or `toHaveText`) that the invoice status in the table has changed."
  ],
  "starterCode": "import { test, expect } from '@playwright/test';\n\ntest('Paying an invoice from a dynamic table, Shadow DOM and iframe', async ({ page }) => {\n  await page.goto('/invoices');\n\n  // 1. Find the table row containing \"Invoice #INV-2026\" without .nth() and XPath:\n  // TODO: const invoiceRow = ...\n\n  // 2. Click the \"Details\" button inside the filtered row:\n  // TODO: ...\n\n  // 3. Type the discount code \"VIP-2026\" into the input hidden in a Web Component (Shadow DOM):\n  // Hint: Playwright automatically pierces the Shadow Root!\n  // TODO: ...\n\n  // 4. Switch to the iframe titled \"Payment gateway\" with frameLocator\n  // and click the \"Confirm transaction\" button:\n  // TODO: const paymentFrame = ...\n\n  // 5. Verify with a web-first assertion that the invoice row now has the status \"PAID\":\n  // TODO: ...\n});",
  "solutionCode": "import { test, expect } from '@playwright/test';\n\ntest('Paying an invoice from a dynamic table, Shadow DOM and iframe', async ({ page }) => {\n  await page.goto('/invoices');\n\n  // 1. Resilient row filtering in a dynamic table (column/row order does not matter):\n  const invoiceRow = page\n    .getByRole('row')\n    .filter({ hasText: 'Invoice #INV-2026' });\n\n  // 2. An action scoped only to the filtered row:\n  await invoiceRow.getByRole('button', { name: 'Details' }).click();\n\n  // 3. Shadow DOM piercing — no element.shadowRoot.querySelector!\n  await page.getByLabel('Discount code').fill('VIP-2026');\n\n  // 4. Safe iframe handling with the lazy FrameLocator object:\n  const paymentFrame = page.frameLocator('iframe[title=\"Payment gateway\"]');\n  await paymentFrame.getByRole('button', { name: 'Confirm transaction' }).click();\n\n  // 5. A web-first assertion on the updated status in the table:\n  await expect(invoiceRow).toContainText('PAID');\n});",
  "solutionExplanation": "The reference solution shows three key Senior-level skills:\n1. `getByRole(\"row\").filter({ hasText })` makes the test independent of table sorting and pagination.\n2. Playwright automatically pierces open Shadow DOM for semantic locators (`getByLabel`, `getByPlaceholder`, `getByRole`) — unlike XPath, which does not support the Shadow DOM.\n3. `page.frameLocator(...)` is a lazy locator with built-in auto-waiting, resilient to frame reloads (`page.frame()` is the lower-level API that returns a `Frame` object or `null` at the moment of the call).",
  "validationRules": [
    { id: "no-xpath-or-nth", label: "No XPath and no brittle `.nth()` indexing", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");const bad=/xpath=|\/\/tr|\/\/td|\.nth\s*\(/i.test(cleanCode);return{passed:!bad,feedback:"Remove XPath selectors and `.nth()` indexing \u2014 use `.filter({ hasText })`."}} },
    { id: "no-timeouts", label: "No `waitForTimeout`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");const hasTimeout=/\.waitForTimeout\s*\(/.test(cleanCode)||/\bwaitForTimeout\s*\(/.test(cleanCode);return{passed:!hasTimeout,feedback:"Remove `waitForTimeout` \u2014 rely on Playwright auto-waiting."}} },
    { id: "has-row-filter", label: "Filtering the dynamic table (`getByRole(\"row\").filter(...)`)", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/getByRole\s*\(\s*['"`]row['"`][\s\S]*?\.filter\s*\(/i.test(cleanCode),feedback:"Locate the invoice row with `page.getByRole('row').filter({ hasText: 'Invoice #INV-2026' })`."}} },
    { id: "has-framelocator", label: "Handling the `iframe` with `frameLocator()`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/frameLocator\s*\(/i.test(cleanCode),feedback:"Use `page.frameLocator('iframe[title=\"Payment gateway\"]')` to interact with the payment frame."}} },
    { id: "has-status-assertion", label: "A web-first assertion on the `\"PAID\"` status", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/await\s+expect\([\s\S]*?\)\.(toContainText|toHaveText|toBeVisible)\s*\([\s\S]*PAID/i.test(cleanCode),feedback:"Verify the invoice status with `await expect(invoiceRow).toContainText('PAID')`."}} }
  ]
},
{
  "id": "challenge-a11y-axe",
  "title": "Task 8 (Day 2): Accessibility Testing (A11y) with AxeBuilder & the Focus Ring",
  "category": "Accessibility (A11y)",
  "level": "Senior",
  "sprintDay": 2,
  "sprintDayTitle": "Day 2: Resilient Locators & Auto-waiting",
  "estimatedTimeMinutes": 20,
  "description": "Write an automated digital accessibility audit for the order form with the @axe-core/playwright library (AxeBuilder) against the WCAG 2.1 AA standard, and test keyboard accessibility (the Tab key and the toBeFocused assertion).",
  "interviewContext": "A senior engineer must know the WCAG 2.1 AA standard (and what changes in 2.2), be able to import and use @axe-core/playwright, know how to isolate the scan (include/exclude) and test accessibility for keyboard users.",
  "requirements": [
    "Create `new AxeBuilder({ page })` and configure the WCAG tags (`wcag2a`, `wcag2aa`, `wcag21aa`).",
    "Exclude the external chat widget with `.exclude(\"#external-support-chat\")`.",
    "Run `.analyze()` and confirm there are no violations: `expect(results.violations).toEqual([])`.",
    "Test keyboard navigation with `page.keyboard.press(\"Tab\")`.",
    "Verify with `expect(locator).toBeFocused()` that the active form field has focus."
  ],
  "starterCode": "import { test, expect } from '@playwright/test';\nimport AxeBuilder from '@axe-core/playwright';\n\ntest.describe('Automated accessibility audit (A11y)', () => {\n  test('The order form meets WCAG 2.1 AA without violations', async ({ page }) => {\n    await page.goto('/checkout');\n\n    // 1. Configure the AxeBuilder scan:\n    // - tags: 'wcag2a', 'wcag2aa'\n    // - exclusion: '#external-support-chat'\n    // const results = await new AxeBuilder({ page })...\n\n    // 2. Assertion: no accessibility violations:\n    // expect(results.violations).toEqual([]);\n  });\n\n  test('Keyboard navigation and the focus indicator', async ({ page }) => {\n    await page.goto('/checkout');\n\n    // 3. Emulate pressing the Tab key with page.keyboard.press(...)\n    // 4. Verify with toBeFocused() that 'Full name' and then 'Email address' get focus\n  });\n});",
  "solutionCode": "import { test, expect } from '@playwright/test';\nimport AxeBuilder from '@axe-core/playwright';\n\ntest.describe('Automated accessibility audit (A11y)', () => {\n  test('The order form meets WCAG 2.1 AA without violations', async ({ page }) => {\n    await page.goto('/checkout');\n\n    // An isolated form scan that excludes the external support widget:\n    const accessibilityResults = await new AxeBuilder({ page })\n      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])\n      .exclude('#external-support-chat')\n      .analyze();\n\n    // Verification: no critical WCAG violations:\n    expect(accessibilityResults.violations).toEqual([]);\n  });\n\n  test('Keyboard navigation and the focus indicator', async ({ page }) => {\n    await page.goto('/checkout');\n\n    // Pressing Tab moves focus to the first form input:\n    await page.keyboard.press('Tab');\n    const nameInput = page.getByLabel('Full name');\n    await expect(nameInput).toBeFocused();\n\n    // The next Tab goes to the email address field:\n    await page.keyboard.press('Tab');\n    const emailInput = page.getByLabel('Email address');\n    await expect(emailInput).toBeFocused();\n  });\n});",
  "solutionExplanation": "@axe-core/playwright checks ARIA semantics, contrast and DOM structure. Using .exclude() protects the pipeline from false failures caused by external widgets. In turn, keyboard.press(\"Tab\") tests with the toBeFocused() assertion check the focus order of the covered fields. They do not prove that the focus indicator is visible or that the whole application is usable without a mouse – that needs separate checks and a manual keyboard pass.",
  "validationRules": [
    { id: "has-axebuilder", label: "Creating `AxeBuilder({ page })`", check: code=>({passed:/new\s+AxeBuilder\s*\(\s*\{\s*page\s*\}\s*\)/i.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"")),feedback:"Create an AxeBuilder instance with `new AxeBuilder({ page })`."}) },
    { id: "has-wcag-tags", label: "Configuring WCAG tags (`withTags`)", check: code=>({passed:/\.withTags\s*\(/i.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"")),feedback:"Use the `.withTags(['wcag2a', 'wcag2aa'])` method."}) },
    { id: "has-violations-check", label: "Asserting on violations (`violations`)", check: code=>({passed:/expect\s*\(\s*\w+\.violations\s*\)/.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"")),feedback:"Check the violations array: `expect(results.violations).toEqual([])`."}) },
    { id: "has-keyboard-tab", label: "Keyboard navigation (`keyboard.press(\"Tab\")`)", check: code=>({passed:/keyboard\.press\s*\(\s*['"`]Tab['"`]\s*\)/i.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,""))&&/toBeFocused/i.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"")),feedback:"Use `await page.keyboard.press('Tab')` and the `expect(...).toBeFocused()` assertion."}) }
  ]
},
{
  "id": "challenge-async-retry",
  "title": "Task 9 (Day 13): TypeScript Async — Promise.all & a Retry Helper with a Fixed Delay",
  "category": "JS/TS Async & Resilience",
  "level": "Principal",
  "sprintDay": 13,
  "sprintDayTitle": "Day 13: Live Coding: Whiteboard Scenarios Under Time Pressure",
  "estimatedTimeMinutes": 20,
  "description": "One of the most common JS/TS coding questions in Senior SDET interviews: write a generic `retry<T>(fn, maxAttempts, delayMs)` helper in plain TypeScript that retries an unstable operation without losing typing and without the `any` type, then use `Promise.all` to fetch and assert data from several API endpoints in parallel in Playwright.",
  "interviewContext": "Interviewers check your grasp of JS/TS asynchrony fundamentals (the event loop, Promise.all vs sequential await, TypeScript `<T>` generics) to make sure the candidate can build their own tools in the framework.",
  "requirements": [
    "Implement the generically typed function `async function retry<T>(fn: () => Promise<T>, maxAttempts: number, delayMs: number): Promise<T>`.",
    "Inside `retry` use a loop with a `try / catch` block, remember the last error and rethrow it once the attempts are exhausted (`throw lastError`).",
    "Between attempts use the delay `await new Promise((resolve) => setTimeout(resolve, delayMs))` (no `any` and no `page.waitForTimeout`).",
    "In the Playwright test fetch two resources in parallel with `await Promise.all([request.get(\"/api/users/me\"), request.get(\"/api/orders\")])`.",
    "Use the `retry(...)` function to call the unstable `/api/payments/health` endpoint (max. 3 attempts) and check status `200`."
  ],
  "starterCode": "import { test, expect } from '@playwright/test';\n\n// 1. Implement a generic retry<T> helper in plain TypeScript (no 'any'):\nasync function retry<T>(\n  fn: () => Promise<T>,\n  maxAttempts: number,\n  delayMs: number\n): Promise<T> {\n  // TODO: attempt loop, try/catch, delay with Promise + setTimeout and a throw at the end\n  throw new Error('Not implemented');\n}\n\ntest('Parallel Promise.all requests and resilient retry for the API', async ({ request }) => {\n  // 2. Fetch the profile and orders in parallel with Promise.all:\n  // TODO: const [userRes, ordersRes] = await Promise.all([...]);\n\n  // 3. Call the unstable healthcheck through retry(..., 3, 200) and check status 200:\n  // TODO: const healthStatus = await retry(async () => { ... }, 3, 200);\n});",
  "solutionCode": "import { test, expect } from '@playwright/test';\n\nasync function retry<T>(\n  fn: () => Promise<T>,\n  maxAttempts: number,\n  delayMs: number\n): Promise<T> {\n  let lastError: unknown;\n\n  for (let attempt = 1; attempt <= maxAttempts; attempt++) {\n    try {\n      return await fn();\n    } catch (error: unknown) {\n      lastError = error;\n      if (attempt < maxAttempts) {\n        await new Promise((resolve) => setTimeout(resolve, delayMs));\n      }\n    }\n  }\n\n  throw lastError;\n}\n\ntest('Parallel Promise.all requests and resilient retry for the API', async ({ request }) => {\n  // Fetching independent resources in parallel (2x faster than sequential await):\n  const [userRes, ordersRes] = await Promise.all([\n    request.get('/api/users/me'),\n    request.get('/api/orders'),\n  ]);\n\n  expect(userRes.status()).toBe(200);\n  expect(ordersRes.status()).toBe(200);\n\n  // A controlled TS retry for an unstable integration operation:\n  const healthStatus = await retry(\n    async () => {\n      const res = await request.get('/api/payments/health');\n      if (res.status() !== 200) {\n        throw new Error(`Unexpected healthcheck status: ${res.status()}`);\n      }\n      return res.status();\n    },\n    3,\n    200\n  );\n\n  expect(healthStatus).toBe(200);\n});",
  "solutionExplanation": "In interviews this task separates people who only know the Playwright API from engineers fluent in TypeScript:\n1. The `<T>` generic keeps full typing of the value returned by `fn()` without falling back to `any`.\n2. Typing the error as `unknown` in `catch (error: unknown)` is the strict TypeScript standard.\n3. Using `Promise.all` halves the time to prepare test data (seeding) compared to calling two `await` requests sequentially.",
  "validationRules": [
    { id: "has-generic-retry", label: "A generic `retry<T>` declaration", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/(?:function\s+retry\s*<\s*T\s*>|const\s+retry\s*=\s*async\s*<\s*T\s*>)/i.test(cleanCode),feedback:"Declare the generic function `async function retry<T>(fn: () => Promise<T>, ...): Promise<T>`."}} },
    { id: "has-try-catch-throw", label: "Error handling with `try / catch` and a rethrow with `throw`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/try\s*\{[\s\S]*?\}\s*catch[\s\S]*?throw\s+(?!new Error\('Not implemented'\))/i.test(cleanCode),feedback:"Implement `try { return await fn(); } catch (error) { ... }` and throw the last error once the attempts are exhausted."}} },
    { id: "has-promise-all", label: "Parallel execution with `Promise.all([...])`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");return{passed:/await\s+Promise\.all\s*\(\s*\[/i.test(cleanCode),feedback:"Use `await Promise.all([request.get(...), request.get(...)])` to fetch the data in parallel."}} },
    { id: "no-any-or-waitfortimeout", label: "No `any` type and no `waitForTimeout`", check: code=>{const cleanCode=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,"");const hasAny=/:\s*any\b|\bas\s+any\b|<\s*any\s*>/i.test(cleanCode);const hasWait=/\.waitForTimeout\s*\(/.test(cleanCode)||/\bwaitForTimeout\s*\(/.test(cleanCode);return{passed:!hasAny&&!hasWait,feedback:"Remove the `any` type (use `unknown` / `<T>`) and do not use `page.waitForTimeout`."}} }
  ]
}
];
