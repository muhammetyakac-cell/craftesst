import { test, expect } from '@playwright/test';
import { createTestUser, loginUser, supabaseAdmin } from './utils';

test.describe('Notifications UI Flow', () => {
  test('bell badge updates when new notification is received', async ({ page }) => {
    const { email, password, user } = await createTestUser('CUSTOMER');
    await loginUser(page, email, password);

    // Initial check: Bell badge should not exist or be 0
    // Wait for the bell icon to be visible
    const bellIcon = page.locator('button[aria-label*="Bildirim"]');
    await expect(bellIcon).toBeVisible();

    // Check that there is no red badge
    const badge = bellIcon.locator('span.bg-red-500');
    await expect(badge).not.toBeVisible();

    // Simulate backend sending a notification
    await supabaseAdmin.from('notifications').insert({
      user_id: user.id,
      title: 'New Notification E2E',
      body: 'This is a test notification.'
    });

    // Real-time listener should pick it up and show the badge
    await expect(badge).toBeVisible({ timeout: 10000 });

    // Open notifications drawer/dropdown
    await bellIcon.click();

    // The notification should be visible in the list
    await expect(page.locator('text=New Notification E2E')).toBeVisible();

    // Click mark as read or wait for it to clear
    const markReadBtn = page.locator('button', { hasText: /Tümünü okundu/i });
    if (await markReadBtn.isVisible()) {
      await markReadBtn.click();
      await expect(badge).not.toBeVisible({ timeout: 5000 });
    }
  });
});
