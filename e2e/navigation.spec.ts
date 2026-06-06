import { test, expect } from '@playwright/test';
import { createTestUser, loginUser } from './utils';

test.describe('Navigation and Authentication UI Flow', () => {
  test('should display language switcher', async ({ page }) => {
    await page.goto('/tr');

    // Language switcher should exist
    const trLink = page.locator('a[href="/tr"]').first();
    const nlLink = page.locator('a[href="/nl"]').first();
    
    await expect(trLink).toBeAttached();
    await expect(nlLink).toBeAttached();

    await page.goto('/nl');
    await expect(page).toHaveURL(/\/nl/);
  });

  test('customer login redirects to /jobs', async ({ page }) => {
    const { email, password } = await createTestUser('CUSTOMER');
    await loginUser(page, email, password);
    await expect(page).toHaveURL(/\/jobs/);
  });

  test('professional login redirects to /feed', async ({ page }) => {
    const { email, password } = await createTestUser('PROFESSIONAL');
    await loginUser(page, email, password);
    await expect(page).toHaveURL(/\/feed/);
  });
});
