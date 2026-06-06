import { test, expect } from '@playwright/test';

const pagesToSnapshot = [
  { name: 'landing', path: '/tr' },
  { name: 'login', path: '/tr/login' },
  { name: 'wizard', path: '/tr/jobs/new' },
];

test.describe('Visual Regression Snapshots', () => {
  for (const pageInfo of pagesToSnapshot) {
    test(`Snapshot: ${pageInfo.name} (Light Mode)`, async ({ page }) => {
      await page.goto(pageInfo.path);
      // Wait for the page to fully load to avoid flaky snapshots with missing images
      await page.waitForLoadState('networkidle');
      
      // Ensure we are in light mode
      const htmlLocator = page.locator('html');
      const isDark = await htmlLocator.evaluate((el) => el.classList.contains('dark'));
      if (isDark) {
        const toggleButton = page.getByRole('button', { name: /Toggle theme/i }).first();
        if (await toggleButton.isVisible()) {
          await toggleButton.click();
        } else {
          // Fallback if toggle isn't found
          await htmlLocator.evaluate((el) => el.classList.remove('dark'));
        }
      }

      // Small delay to allow any CSS transitions from theme change to settle
      await page.waitForTimeout(500);

      await expect(page).toHaveScreenshot(`${pageInfo.name}-light.png`, { 
        fullPage: true,
        // Mask out dynamic parts if needed (e.g. carousels or randomly generated items)
        // mask: [page.locator('.dynamic-content')]
      });
    });

    test(`Snapshot: ${pageInfo.name} (Dark Mode)`, async ({ page }) => {
      await page.goto(pageInfo.path);
      await page.waitForLoadState('networkidle');

      // Ensure we are in dark mode
      const htmlLocator = page.locator('html');
      const isDark = await htmlLocator.evaluate((el) => el.classList.contains('dark'));
      if (!isDark) {
        const toggleButton = page.getByRole('button', { name: /Toggle theme/i }).first();
        if (await toggleButton.isVisible()) {
          await toggleButton.click();
        } else {
          await htmlLocator.evaluate((el) => el.classList.add('dark'));
        }
      }

      await page.waitForTimeout(500);

      await expect(page).toHaveScreenshot(`${pageInfo.name}-dark.png`, { 
        fullPage: true 
      });
    });
  }
});
