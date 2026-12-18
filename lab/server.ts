import express from 'express';

const app = express();
app.use(express.json());

const PORT = Number(process.env.LAB_PORT || 4173);

// In-memory state for deterministic Sandbox scenarios
let jobCounter = 100;
const jobPolls = new Map<string, number>();
const healthAttemptsByKey = new Map<string, number>();

interface SandboxNote {
  id: string;
  title: string;
}
let noteCounter = 1;
const notes = new Map<string, SandboxNote>();

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Playwright Senior Prep — Sandbox App' });
});

app.post('/api/lab/reset', (req, res) => {
  const key = String(req.body?.key || 'default');
  healthAttemptsByKey.delete(key);
  jobPolls.clear();
  notes.clear();
  res.json({ reset: true });
});

// Landing Hub of the Sandbox App
app.get('/', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Sandbox App | Playwright Senior Lab</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; max-width: 860px; margin: 40px auto; padding: 0 20px; line-height: 1.6; }
    h1 { color: #34d399; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; margin-top: 24px; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 16px; }
    a { color: #38bdf8; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { background: #020617; padding: 2px 6px; border-radius: 4px; color: #a7f3d0; font-size: 0.85em; }
  </style>
</head>
<body>
  <main>
    <h1>Sandbox App (Playwright Senior Lab)</h1>
    <p>A local test environment providing real UI views (Shadow DOM, iframe, tables, A11y, forms) and API endpoints for all 10 Live Coding tasks.</p>
    <div class="grid">
      <div class="card">
        <h3>Task 1: Store</h3>
        <a href="/shop">/shop</a>
        <p>Asynchronous add to cart (Smartwatch Pro).</p>
      </div>
      <div class="card">
        <h3>Task 2: Invoices</h3>
        <a href="/invoices">/invoices</a>
        <p>Dynamic table + Shadow DOM + nested <code>&lt;iframe&gt;</code>.</p>
      </div>
      <div class="card">
        <h3>Task 3: Batch Jobs</h3>
        <a href="/batch-jobs">/batch-jobs</a>
        <p>Polling the job status <code>PENDING → PROCESSING → COMPLETED</code>.</p>
      </div>
      <div class="card">
        <h3>Tasks 4 and 8: Checkout & A11y</h3>
        <a href="/checkout">/checkout</a>
        <p>Payment <code>/api/v1/payments</code> and a WCAG 2.1 AA form.</p>
      </div>
      <div class="card">
        <h3>Task 6: Auth & Admin</h3>
        <a href="/login">/login</a> · <a href="/admin">/admin</a>
        <p>API login <code>/api/auth/login</code> and a <code>storageState</code> session.</p>
      </div>
      <div class="card">
        <h3>Task 7: Fluent POM</h3>
        <a href="/order">/order</a>
        <p>The order placement flow with express delivery.</p>
      </div>
      <div class="card">
        <h3>Task 10: Notes & Custom Fixtures</h3>
        <a href="/notes-workspace">/notes-workspace</a>
        <p>Seed via <code>POST /api/notes</code> and cleanup via <code>DELETE /api/notes/:id</code> in <code>test.extend()</code>.</p>
      </div>
    </div>
  </main>
</body>
</html>`);
});

// Task 1: /shop
app.get('/shop', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Store — Sandbox App</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 16px; background: #f8fafc; color: #0f172a; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 12px; margin-bottom: 24px; }
    article { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
    button { background: #059669; color: #ffffff; border: 0; border-radius: 6px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <header>
    <h1>Electronics Store</h1>
    <div>Cart: <span data-testid="cart-count-badge" id="cart-count-badge">0</span></div>
  </header>
  <main>
    <article class="product-card">
      <div>
        <h2>Wireless Headphones</h2>
        <p>$499</p>
      </div>
      <button type="submit" data-product="headphones">Add to cart</button>
    </article>
    <article class="product-card">
      <div>
        <h2>Smartwatch Pro</h2>
        <p>$1299</p>
      </div>
      <button type="submit" data-product="smartwatch">Add to cart</button>
    </article>
  </main>
  <script>
    let count = 0;
    document.querySelectorAll('button[data-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          count += 1;
          document.getElementById('cart-count-badge').textContent = String(count);
        }, 120);
      });
    });
  </script>
</body>
</html>`);
});

// Task 2: /invoices + /payment-frame (Table + Shadow DOM + iframe)
app.get('/payment-frame', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Payment gateway</title></head>
<body style="font-family: system-ui, sans-serif; padding: 14px; background: #f1f5f9; color: #0f172a;">
  <p style="margin: 0 0 10px;">External payment frame</p>
  <button type="button" id="confirm-tx" style="background: #0284c7; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; cursor: pointer;">
    Confirm transaction
  </button>
  <script>
    document.getElementById('confirm-tx').addEventListener('click', () => {
      window.parent.postMessage('PAYMENT_CONFIRMED', '*');
    });
  </script>
</body>
</html>`);
});

app.get('/invoices', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoices — Sandbox App</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 820px; margin: 40px auto; padding: 0 16px; background: #f8fafc; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; background: #ffffff; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }
    th { background: #e2e8f0; }
    button { background: #0f172a; color: #ffffff; border: 0; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  </style>
</head>
<body>
  <main>
    <h1>Invoices</h1>
    <table>
      <thead>
        <tr>
          <th>Number</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr data-invoice="INV-2025">
          <td>Invoice #INV-2025</td>
          <td>$490</td>
          <td class="status">PAID</td>
          <td><button type="button">Details</button></td>
        </tr>
        <tr data-invoice="INV-2026">
          <td>Invoice #INV-2026</td>
          <td>$1290</td>
          <td class="status">PENDING</td>
          <td><button type="button" id="open-inv-2026">Details</button></td>
        </tr>
      </tbody>
    </table>

    <section id="details-panel" hidden style="margin-top: 24px; background: #fff; border: 1px solid #cbd5e1; padding: 16px; border-radius: 8px;">
      <h2>Invoice #INV-2026 details</h2>
      <promo-coupon-box></promo-coupon-box>
      <div style="margin-top: 16px;">
        <iframe title="Payment gateway" src="/payment-frame" width="100%" height="120" style="border: 1px solid #cbd5e1; border-radius: 6px;"></iframe>
      </div>
    </section>
  </main>

  <script>
    class PromoCouponBox extends HTMLElement {
      constructor() {
        super();
        const shadow = this.attachShadow({ mode: 'open' });
        shadow.innerHTML = \`
          <div>
            <label for="coupon-code" style="display:block; margin-bottom:4px; font-weight:600;">Discount code</label>
            <input id="coupon-code" type="text" placeholder="Enter discount code..." style="padding:6px 10px; border:1px solid #94a3b8; border-radius:6px;" />
          </div>
        \`;
      }
    }
    customElements.define('promo-coupon-box', PromoCouponBox);

    document.getElementById('open-inv-2026').addEventListener('click', () => {
      document.getElementById('details-panel').hidden = false;
    });

    window.addEventListener('message', (event) => {
      if (event.data === 'PAYMENT_CONFIRMED') {
        setTimeout(() => {
          const statusCell = document.querySelector('tr[data-invoice="INV-2026"] .status');
          if (statusCell) statusCell.textContent = 'PAID';
        }, 80);
      }
    });
  </script>
</body>
</html>`);
});

// Task 3: /batch-jobs + /api/jobs + /api/jobs/:id
app.get('/batch-jobs', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Background jobs — Sandbox App</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px;">
  <main>
    <h1>Batch processing</h1>
    <button type="button" id="start-job">Start process</button>
    <p>Job ID: <strong data-testid="job-id" id="job-id"></strong></p>
  </main>
  <script>
    document.getElementById('start-job').addEventListener('click', async () => {
      const res = await fetch('/api/jobs', { method: 'POST' });
      const data = await res.json();
      document.getElementById('job-id').textContent = data.id;
    });
  </script>
</body>
</html>`);
});

app.post('/api/jobs', (_req, res) => {
  jobCounter += 1;
  const id = `job-${jobCounter}`;
  jobPolls.set(id, 0);
  res.status(201).json({ id, status: 'PENDING' });
});

app.get('/api/jobs/:id', (req, res) => {
  const { id } = req.params;
  const count = (jobPolls.get(id) ?? 0) + 1;
  jobPolls.set(id, count);

  const status = count === 1 ? 'PENDING' : count === 2 ? 'PROCESSING' : 'COMPLETED';
  res.json({ id, status, attempt: count });
});

// Task 4 & 8: /checkout + /api/v1/payments
// NOTE: <input id="full-name"> MUST be the 1st focusable element on the page so Tab focuses it immediately,
// followed by <input id="email"> as 2nd focusable element!
app.get('/checkout', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Checkout — Sandbox App</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; background: #ffffff; color: #0f172a; }
    .field { margin-bottom: 16px; }
    label { display: block; font-weight: 600; margin-bottom: 6px; color: #0f172a; }
    input { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #475569; border-radius: 6px; font-size: 16px; color: #0f172a; background: #ffffff; }
    input:focus, button:focus { outline: 3px solid #0284c7; outline-offset: 2px; }
    button { background: #047857; color: #ffffff; border: 0; border-radius: 6px; padding: 10px 18px; font-size: 15px; font-weight: 600; cursor: pointer; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    [role="alert"] { margin-top: 16px; padding: 12px; border-radius: 6px; background: #fef2f2; border: 1px solid #dc2626; color: #991b1b; font-weight: 600; }
    [role="status"] { margin-top: 16px; padding: 12px; border-radius: 6px; background: #ecfdf5; border: 1px solid #059669; color: #065f46; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>Order and payment form</h1>
    <form id="checkout-form">
      <div class="field">
        <label for="full-name">Full name</label>
        <input id="full-name" name="fullName" type="text" autocomplete="name" />
      </div>
      <div class="field">
        <label for="email">Email address</label>
        <input id="email" name="email" type="email" autocomplete="email" />
      </div>
      <button type="button" id="pay-btn">Pay now</button>
    </form>
    <div id="feedback-area"></div>
  </main>

  <aside id="external-support-chat" aria-label="Support chat">
    <p style="font-size: 12px; color: #475569; margin-top: 32px;">Third-party support widget</p>
  </aside>

  <script>
    const payBtn = document.getElementById('pay-btn');
    const feedback = document.getElementById('feedback-area');

    payBtn.addEventListener('click', async () => {
      payBtn.disabled = true;
      feedback.innerHTML = '';
      try {
        const res = await fetch('/api/v1/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: 299 }),
        });
        const data = await res.json();
        if (!res.ok) {
          feedback.innerHTML = '<div role="alert">' + (data.error || 'Payment error') + '</div>';
        } else {
          feedback.innerHTML = '<div role="status">Payment successful!</div>';
        }
      } catch (err) {
        feedback.innerHTML = '<div role="alert">Connection error with the payment gateway</div>';
      } finally {
        payBtn.disabled = false;
      }
    });
  </script>
</body>
</html>`);
});

app.post('/api/v1/payments', (_req, res) => {
  res.json({ status: 'PAID', transactionId: 'tx-2026-001' });
});

// Task 5: /api/products/:id (Zod Schema Validation)
app.get('/api/products/:id', (req, res) => {
  res.json({
    id: req.params.id,
    name: 'Playwright Enterprise Kit',
    price: 299,
    inStock: true,
  });
});

// Task 6: /login, /api/auth/login, /admin
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }
  res.cookie('sandbox_session', 'valid-admin-session', { httpOnly: false, path: '/' });
  res.json({ token: 'jwt-sandbox-admin-2026', email, role: 'ADMIN' });
});

app.get('/login', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Login — Sandbox App</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 420px; margin: 60px auto; padding: 0 16px;">
  <main>
    <h1>Login</h1>
    <form id="login-form">
      <label for="email">Email</label><br />
      <input id="email" type="email" /><br /><br />
      <label for="password">Password</label><br />
      <input id="password" type="password" /><br /><br />
      <button type="submit">Log in</button>
    </form>
  </main>
</body>
</html>`);
});

app.get('/admin', (req, res) => {
  const hasCookie = String(req.headers.cookie || '').includes('sandbox_session=valid-admin-session');
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Admin Panel — Sandbox App</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px;">
  <main id="admin-root">
    <p>Verifying session...</p>
  </main>
  <script>
    const hasCookie = ${JSON.stringify(hasCookie)};
    const hasToken = Boolean(localStorage.getItem('auth_token'));
    const root = document.getElementById('admin-root');
    if (hasCookie || hasToken) {
      root.innerHTML = '<h1>Admin Panel</h1><p data-testid="auth-status">Authorization successful</p>';
    } else {
      root.innerHTML = '<h1>Access denied (401)</h1><p>Log in to continue.</p>';
    }
  </script>
</body>
</html>`);
});

// Task 7: /order (Fluent POM)
app.get('/order', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Order — Sandbox App</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 540px; margin: 40px auto; padding: 0 16px;">
  <main id="order-app">
    <h1>Place an order</h1>
    <form id="order-form">
      <div style="margin-bottom: 12px;">
        <label for="address">Street address</label><br />
        <input id="address" type="text" />
      </div>
      <div style="margin-bottom: 12px;">
        <label for="city">City</label><br />
        <input id="city" type="text" />
      </div>
      <fieldset style="margin-bottom: 16px;">
        <legend>Delivery method</legend>
        <label><input type="radio" name="delivery" value="standard" /> Standard delivery</label><br />
        <label><input type="radio" name="delivery" value="express" /> Express delivery</label>
      </fieldset>
      <button type="submit">Place order and pay</button>
    </form>
  </main>
  <script>
    document.getElementById('order-form').addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('order-app').innerHTML =
        '<h1>Thank you for your order</h1><p>Order number: #ORD-2026</p>';
    });
  </script>
</body>
</html>`);
});

// Task 9: /api/users/me, /api/orders, /api/payments/health
app.get('/api/users/me', (_req, res) => {
  res.json({ id: 'u-1', name: 'Senior QA', role: 'senior-qa' });
});

app.get('/api/orders', (_req, res) => {
  res.json([{ id: 'ord-101', total: 299, status: 'PAID' }]);
});

app.get('/api/payments/health', (req, res) => {
  const key = String(req.headers['x-lab-run'] || 'default');
  const attempt = (healthAttemptsByKey.get(key) ?? 0) + 1;
  healthAttemptsByKey.set(key, attempt);

  if (attempt < 3) {
    res.status(500).json({ status: 'TEMPORARY_UNAVAILABLE', attempt });
    return;
  }
  res.json({ status: 'OK', attempt });
});

// Task 10: /notes-workspace + /api/notes (Custom Fixtures, seed and teardown)
app.get('/api/notes', (_req, res) => {
  res.json(Array.from(notes.values()));
});

app.post('/api/notes', (req, res) => {
  const id = `note-${noteCounter++}`;
  const note: SandboxNote = { id, title: String(req.body?.title || 'New note') };
  notes.set(id, note);
  res.status(201).json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const deleted = notes.delete(req.params.id);
  res.status(deleted ? 200 : 404).json({ deleted });
});

app.get('/notes-workspace', (_req, res) => {
  const listItems = Array.from(notes.values())
    .map((n) => `<li data-note-id="${escapeHtml(n.id)}">${escapeHtml(n.title)}</li>`)
    .join('');
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Notes Workspace — Sandbox</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px;">
  <main>
    <h1>Team Notes</h1>
    <ul>${listItems || '<li>No notes</li>'}</ul>
  </main>
</body>
</html>`);
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Sandbox App is running at http://127.0.0.1:${PORT}`);
});
