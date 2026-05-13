// @ts-check
import { test, expect } from '@playwright/test';

/**
 * All tests run against the live dev servers:
 *   Frontend  → http://localhost:5173  (baseURL in playwright.config.js)
 *   Backend   → http://localhost:3001
 *
 * AI endpoints (POST /api/summarize, POST /api/summarize-all) are mocked with
 * page.route() so no real OpenAI key is required for the UI tests.
 * The raw API contract tests for those routes call the real server directly
 * and are tagged @ai so they can be skipped in CI without an API key:
 *   npx playwright test --grep-invert @ai
 */

const API = 'http://localhost:3001';

// ─── shared mock helpers ─────────────────────────────────────────────────────

const MOCK_CARD_SUMMARY = 'Mocked AI summary for a single card.';
const MOCK_ALL_SUMMARY = {
  summary:
    '**Overview**\nAll feedback shows positive momentum.\n\n' +
    '**Key Themes**\n- Cloud skills [1], [2]\n\n' +
    '**Conclusion**\nStrong progress overall.',
  citations: [
    { index: 1, author: 'Aanya Singh', excerpt: 'Azure Cloud progress...' },
    { index: 2, author: 'Alex Carter', excerpt: 'AWS Fundamentals...' },
  ],
  total: 21,
};

async function mockSummarize(page) {
  await page.route('**/api/summarize', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ summary: MOCK_CARD_SUMMARY }),
    })
  );
  await page.route('**/api/feedbacks/*/summary', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 1, summary: MOCK_CARD_SUMMARY }),
    })
  );
}

async function mockSummarizeAll(page, override) {
  await page.route('**/api/summarize-all', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(override ?? MOCK_ALL_SUMMARY),
    })
  );
}

// ─── 1. Page load & core UI ─────────────────────────────────────────────────

test.describe('Page load & core UI', () => {
  test('heading is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Feedback Wall' })).toBeVisible();
  });

  test('subtitle is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Leave a note — no login required')).toBeVisible();
  });

  test('form fields and Post button are rendered', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByPlaceholder("What's on your mind?")).toBeVisible();
    await expect(page.getByPlaceholder('Anonymous')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Post feedback' })).toBeVisible();
  });

  test('"Summarise All Feedback" button is rendered below the form', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('button', { name: /Summarise All Feedback/i })
    ).toBeVisible();
  });

  test('feedback cards are visible on load', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.grid > div').first()).toBeVisible({ timeout: 10_000 });
  });
});

// ─── 2. GET /api/feedbacks — API contract ───────────────────────────────────

test.describe('GET /api/feedbacks', () => {
  test('returns 200 with a JSON array', async ({ request }) => {
    const res = await request.get(`${API}/api/feedbacks`);
    expect(res.status()).toBe(200);
    expect(Array.isArray(await res.json())).toBe(true);
  });

  test('every item has id, content, author, created_at', async ({ request }) => {
    const res = await request.get(`${API}/api/feedbacks`);
    const items = await res.json();
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('content');
      expect(item).toHaveProperty('author');
      expect(item).toHaveProperty('created_at');
    }
  });

  test('items are ordered newest first', async ({ request }) => {
    const res = await request.get(`${API}/api/feedbacks`);
    const items = await res.json();
    if (items.length >= 2) {
      const t0 = new Date(items[0].created_at + 'Z').getTime();
      const t1 = new Date(items[1].created_at + 'Z').getTime();
      expect(t0).toBeGreaterThanOrEqual(t1);
    }
  });

  test('no query params needed — bare GET succeeds', async ({ request }) => {
    const res = await request.get(`${API}/api/feedbacks`);
    expect(res.ok()).toBe(true);
  });
});

// ─── 3. POST /api/feedbacks — API contract ──────────────────────────────────

test.describe('POST /api/feedbacks', () => {
  test('happy path: 201 with full record echoed back', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'API contract happy path', author: 'Playwright' },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.id).toBeDefined();
    expect(body.content).toBe('API contract happy path');
    expect(body.author).toBe('Playwright');
    expect(body.created_at).toBeDefined();
  });

  test('omitted author → stored as "Anonymous"', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'Author omitted' },
    });
    expect(res.status()).toBe(201);
    expect((await res.json()).author).toBe('Anonymous');
  });

  test('blank author (spaces only) → stored as "Anonymous"', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'Blank author test', author: '   ' },
    });
    expect(res.status()).toBe(201);
    expect((await res.json()).author).toBe('Anonymous');
  });

  test('content at exactly 280 chars → 201', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'B'.repeat(280), author: 'Boundary' },
    });
    expect(res.status()).toBe(201);
  });

  test('content at 281 chars → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'B'.repeat(281) },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBeDefined();
  });

  test('empty content → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: '' },
    });
    expect(res.status()).toBe(400);
  });

  test('missing content field → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { author: 'No content at all' },
    });
    expect(res.status()).toBe(400);
  });

  test('content of only whitespace → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: '   ' },
    });
    expect(res.status()).toBe(400);
  });

  test('author at exactly 50 chars → 201', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'Author boundary', author: 'C'.repeat(50) },
    });
    expect(res.status()).toBe(201);
  });

  test('author at 51 chars → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/feedbacks`, {
      data: { content: 'Author too long', author: 'C'.repeat(51) },
    });
    expect(res.status()).toBe(400);
  });
});

// ─── 4. PATCH /api/feedbacks/:id/summary — API contract ─────────────────────

test.describe('PATCH /api/feedbacks/:id/summary', () => {
  test('happy path: saves summary and returns updated record', async ({ request }) => {
    const created = await (
      await request.post(`${API}/api/feedbacks`, {
        data: { content: 'Patch summary test', author: 'Playwright' },
      })
    ).json();

    const res = await request.patch(`${API}/api/feedbacks/${created.id}/summary`, {
      data: { summary: 'Playwright-generated summary.' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(created.id);
    expect(body.summary).toBe('Playwright-generated summary.');
  });

  test('empty summary → 400', async ({ request }) => {
    const created = await (
      await request.post(`${API}/api/feedbacks`, {
        data: { content: 'Edge case summary' },
      })
    ).json();

    const res = await request.patch(`${API}/api/feedbacks/${created.id}/summary`, {
      data: { summary: '' },
    });
    expect(res.status()).toBe(400);
  });

  test('missing summary field → 400', async ({ request }) => {
    const created = await (
      await request.post(`${API}/api/feedbacks`, {
        data: { content: 'Missing summary field test' },
      })
    ).json();

    const res = await request.patch(`${API}/api/feedbacks/${created.id}/summary`, {
      data: {},
    });
    expect(res.status()).toBe(400);
  });

  test('non-existent id → 404', async ({ request }) => {
    const res = await request.patch(`${API}/api/feedbacks/999999999/summary`, {
      data: { summary: 'Ghost summary' },
    });
    expect(res.status()).toBe(404);
  });
});

// ─── 5. FeedbackForm — posting feedback (UI) ─────────────────────────────────

test.describe('FeedbackForm — posting feedback', () => {
  test('happy path: submitted card appears on the wall', async ({ page }) => {
    await page.goto('/');
    const unique = `E2E ${Date.now()}`;
    await page.getByPlaceholder("What's on your mind?").fill(unique);
    await page.getByPlaceholder('Anonymous').fill('E2E User');
    await page.getByRole('button', { name: 'Post feedback' }).click();
    await expect(page.getByText(unique)).toBeVisible({ timeout: 10_000 });
  });

  test('form fields clear after successful submit', async ({ page }) => {
    await page.goto('/');
    const textarea = page.getByPlaceholder("What's on your mind?");
    const authorInput = page.getByPlaceholder('Anonymous');
    await textarea.fill('Clear me');
    await authorInput.fill('Clear Author');
    await page.getByRole('button', { name: 'Post feedback' }).click();
    await expect(textarea).toHaveValue('', { timeout: 10_000 });
    await expect(authorInput).toHaveValue('', { timeout: 10_000 });
  });

  test('blank author → card shows "Anonymous"', async ({ page }) => {
    await page.goto('/');
    const unique = `Anon-${Date.now()}`;
    await page.getByPlaceholder("What's on your mind?").fill(unique);
    // leave author blank
    await page.getByRole('button', { name: 'Post feedback' }).click();
    // find the card
    const card = page.locator('.grid > div').filter({ hasText: unique });
    await expect(card).toBeVisible({ timeout: 10_000 });
    await expect(card.getByText(/Anonymous/)).toBeVisible();
  });

  test('empty content → inline error shown, no new card', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.grid > div').first()).toBeVisible({ timeout: 10_000 });
    const countBefore = await page.locator('.grid > div').count();
    await page.getByRole('button', { name: 'Post feedback' }).click();
    await expect(page.getByText('Feedback cannot be empty')).toBeVisible();
    await expect(page.locator('.grid > div')).toHaveCount(countBefore);
  });

  test('no browser alert() is used on error', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', () => { dialogFired = true; });
    await page.goto('/');
    await page.getByRole('button', { name: 'Post feedback' }).click();
    await page.waitForTimeout(500);
    expect(dialogFired).toBe(false);
  });

  test('Post button disabled while content length exceeds 280', async ({ page }) => {
    await page.goto('/');
    // Set value via JS to bypass maxLength attribute
    await page.getByPlaceholder("What's on your mind?").evaluate(
      (el, val) => { el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); },
      'X'.repeat(281)
    );
    // React event fires change; trigger React's onChange via typing
    await page.getByPlaceholder("What's on your mind?").press('Space');
    await page.getByPlaceholder("What's on your mind?").press('Backspace');
    // Re-fill programmatically to ensure state exceeds limit
    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      nativeInputValueSetter.call(ta, 'X'.repeat(281));
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.getByRole('button', { name: 'Post feedback' })).toBeDisabled();
  });
});

// ─── 6. Character counter ────────────────────────────────────────────────────

test.describe('Character counter', () => {
  test('starts at 0/280 when content is empty', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('0/280')).toBeVisible();
  });

  test('increments correctly as user types', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder("What's on your mind?").fill('Hello World');
    await expect(page.getByText('11/280')).toBeVisible();
  });

  test('maxLength prevents input beyond 280 chars', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder("What's on your mind?").fill('A'.repeat(300));
    await expect(page.getByText('280/280')).toBeVisible();
  });

  test('counter text turns red when over limit (programmatic)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      nativeInputValueSetter.call(ta, 'X'.repeat(281));
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const counter = page.locator('span').filter({ hasText: /\d+\/280/ });
    await expect(counter).toHaveClass(/text-red/);
  });
});

// ─── 7. Polling ──────────────────────────────────────────────────────────────

test.describe('Polling', () => {
  test('feedback added via API appears on wall within polling window', async ({ page, request }) => {
    await page.goto('/');
    const unique = `Poll-${Date.now()}`;
    // bypass the UI — post directly to the API
    await request.post(`${API}/api/feedbacks`, {
      data: { content: unique, author: 'Poll Bot' },
    });
    // 8-second poll + margin
    await expect(page.getByText(unique)).toBeVisible({ timeout: 12_000 });
  });

  test('immediate re-fetch happens after UI form submit', async ({ page }) => {
    await page.goto('/');
    const unique = `ImmedPoll-${Date.now()}`;
    await page.getByPlaceholder("What's on your mind?").fill(unique);
    await page.getByRole('button', { name: 'Post feedback' }).click();
    // should appear well within 1 second (immediate re-fetch, not waiting for poll)
    await expect(page.getByText(unique)).toBeVisible({ timeout: 3_000 });
  });
});

// ─── 8. FeedbackCard — Generate Summary (mocked) ─────────────────────────────

test.describe('FeedbackCard — Generate Summary', () => {
  test('each unsummarised card shows a "Generate Summary" button', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('button', { name: /Generate Summary/i }).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test('clicking the button shows loading state then summary (mocked)', async ({ page }) => {
    await mockSummarize(page);
    await page.goto('/');

    const btn = page.getByRole('button', { name: /Generate Summary/i }).first();
    await expect(btn).toBeVisible({ timeout: 10_000 });
    await btn.click();

    await expect(page.getByText(MOCK_CARD_SUMMARY)).toBeVisible({ timeout: 8_000 });
  });

  test('button is replaced by "AI Summary" section after generation (mocked)', async ({ page }) => {
    await mockSummarize(page);
    await page.goto('/');

    await page.getByRole('button', { name: /Generate Summary/i }).first().click();
    await expect(page.getByText(MOCK_CARD_SUMMARY)).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText(/AI Summary/i).first()).toBeVisible();
  });

  test('API error shows error message on card (mocked failure)', async ({ page }) => {
    await page.route('**/api/summarize', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'OPENAI_API_KEY is not configured on the server.' }),
      })
    );

    await page.goto('/');
    await page.getByRole('button', { name: /Generate Summary/i }).first().click();
    await expect(
      page.getByText(/OPENAI_API_KEY|not configured|Failed/i).first()
    ).toBeVisible({ timeout: 8_000 });
  });

  test('cards that already have a summary skip the button', async ({ page, request }) => {
    // Create a feedback, then PATCH a summary onto it directly
    const unique = `PreSummarised-${Date.now()}`;
    const { id } = await (
      await request.post(`${API}/api/feedbacks`, {
        data: { content: unique, author: 'Playwright' },
      })
    ).json();
    await request.patch(`${API}/api/feedbacks/${id}/summary`, {
      data: { summary: 'Pre-existing summary text.' },
    });

    await page.goto('/');
    const card = page.locator('.grid > div').filter({ hasText: unique });
    await expect(card).toBeVisible({ timeout: 10_000 });
    await expect(card.getByText('Pre-existing summary text.')).toBeVisible();
    await expect(card.getByRole('button', { name: /Generate Summary/i })).not.toBeVisible();
  });
});

// ─── 9. Summarise All Feedback modal (mocked) ────────────────────────────────

test.describe('Summarise All Feedback modal', () => {
  test.beforeEach(async ({ page }) => {
    await mockSummarizeAll(page);
    await page.goto('/');
  });

  test('happy path: modal opens with title, summary, and citations', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Consolidated Feedback Summary' })
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/All feedback shows positive momentum/i)).toBeVisible();
    await expect(page.getByText('Aanya Singh', { exact: true })).toBeVisible();
  });

  test('modal displays total feedback count', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(page.getByText(/21 feedback/i)).toBeVisible({ timeout: 8_000 });
  });

  test('inline citation markers [N] are rendered', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(page.getByText('[1]').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText('[2]').first()).toBeVisible();
  });

  test('citation legend lists authors and excerpts', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(page.getByText(/Citations/i)).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText('Alex Carter', { exact: true })).toBeVisible();
  });

  test('modal closes when × is clicked', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    const heading = page.getByRole('heading', { name: 'Consolidated Feedback Summary' });
    await expect(heading).toBeVisible({ timeout: 8_000 });
    await page.getByRole('button', { name: '×' }).click();
    await expect(heading).not.toBeVisible();
  });

  test('modal closes when backdrop is clicked', async ({ page }) => {
    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    const heading = page.getByRole('heading', { name: 'Consolidated Feedback Summary' });
    await expect(heading).toBeVisible({ timeout: 8_000 });
    await page.locator('.fixed.inset-0').click({ position: { x: 10, y: 10 } });
    await expect(heading).not.toBeVisible();
  });

  test('button shows loading state while fetching', async ({ page }) => {
    // Delay the mock so we can catch the loading state
    await page.unroute('**/api/summarize-all');
    await page.route('**/api/summarize-all', async (route) => {
      await new Promise((r) => setTimeout(r, 800));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_ALL_SUMMARY),
      });
    });

    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(page.getByText(/Analysing all feedback/i)).toBeVisible();
  });

  test('API error shows inline error, modal does not open (mocked failure)', async ({ page }) => {
    await page.unroute('**/api/summarize-all');
    await page.route('**/api/summarize-all', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'OPENAI_API_KEY is not configured.' }),
      })
    );

    await page.getByRole('button', { name: /Summarise All Feedback/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Consolidated Feedback Summary' })
    ).not.toBeVisible({ timeout: 5_000 });
    await expect(
      page.getByText(/OPENAI_API_KEY|not configured|Failed/i)
    ).toBeVisible({ timeout: 5_000 });
  });
});

// ─── 10. POST /api/summarize-all — API contract (@ai) ────────────────────────

test.describe('POST /api/summarize-all @ai', () => {
  test('returns 200 with summary string, citations array, and total', async ({ request }) => {
    const res = await request.post(`${API}/api/summarize-all`, { data: {} });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.summary).toBe('string');
    expect(body.summary.length).toBeGreaterThan(10);
    expect(Array.isArray(body.citations)).toBe(true);
    expect(typeof body.total).toBe('number');
    expect(body.total).toBeGreaterThan(0);
  });

  test('every citation has index, author, and excerpt', async ({ request }) => {
    const res = await request.post(`${API}/api/summarize-all`, { data: {} });
    const { citations } = await res.json();
    for (const c of citations) {
      expect(typeof c.index).toBe('number');
      expect(typeof c.author).toBe('string');
      expect(typeof c.excerpt).toBe('string');
    }
  });

  test('total matches the live feedback count', async ({ request }) => {
    const [feedRes, sumRes] = await Promise.all([
      request.get(`${API}/api/feedbacks`),
      request.post(`${API}/api/summarize-all`, { data: {} }),
    ]);
    const feedbacks = await feedRes.json();
    const { total } = await sumRes.json();
    expect(total).toBe(feedbacks.length);
  });
});

// ─── 11. POST /api/summarize — API contract (@ai) ────────────────────────────

test.describe('POST /api/summarize @ai', () => {
  test('returns 200 with a non-empty summary string', async ({ request }) => {
    const res = await request.post(`${API}/api/summarize`, {
      data: { content: 'Testing summarization API directly.', author: 'Playwright' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.summary).toBe('string');
    expect(body.summary.length).toBeGreaterThan(5);
  });

  test('empty content → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/summarize`, {
      data: { content: '' },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toBeDefined();
  });

  test('missing content → 400', async ({ request }) => {
    const res = await request.post(`${API}/api/summarize`, {
      data: { author: 'No content' },
    });
    expect(res.status()).toBe(400);
  });
});
