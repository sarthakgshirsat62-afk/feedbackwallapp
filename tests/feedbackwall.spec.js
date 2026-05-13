// @ts-check
import { test, expect } from '@playwright/test';

test.describe('Feedback Wall', () => {
  test('loads the page and shows the form', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Feedback Wall' })).toBeVisible();
    await expect(page.getByPlaceholder("What's on your mind?")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Post feedback' })).toBeVisible();
  });

  test('shows existing feedback cards on load', async ({ page }) => {
    await page.goto('/');
    // At least one card should be visible (seeded data)
    const cards = page.locator('.grid > div');
    await expect(cards.first()).toBeVisible({ timeout: 10_000 });
  });

  test('submits new feedback and shows it on the wall', async ({ page }) => {
    await page.goto('/');
    const unique = `Test note ${Date.now()}`;
    await page.getByPlaceholder("What's on your mind?").fill(unique);
    await page.getByPlaceholder('Anonymous').fill('Playwright Bot');
    await page.getByRole('button', { name: 'Post feedback' }).click();
    // Card should appear within the 8-second polling window (or immediately)
    await expect(page.getByText(unique)).toBeVisible({ timeout: 10_000 });
  });

  test('blocks submission when content is empty', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Post feedback' }).click();
    await expect(page.getByText('Feedback cannot be empty')).toBeVisible();
  });

  test('"Summarise All Feedback" button is present', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /summarise all feedback/i })).toBeVisible();
  });

  test('each card has a Generate Summary button when no summary exists', async ({ page }) => {
    await page.goto('/');
    const btn = page.getByRole('button', { name: /generate summary/i }).first();
    await expect(btn).toBeVisible({ timeout: 10_000 });
  });
});
