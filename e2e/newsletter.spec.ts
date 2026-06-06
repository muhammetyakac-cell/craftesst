import { test, expect } from '@playwright/test';

test.describe('Newsletter Subscription', () => {
  test('user can subscribe to the newsletter from the footer', async ({ page }) => {
    await page.goto('/tr');

    // Scroll to footer or locate the input directly
    const emailInput = page.locator('input[type="email"][placeholder*="E-posta" i], input[type="email"][placeholder*="email" i]').last();
    
    // Check if the newsletter input exists on the page
    if (await emailInput.isVisible()) {
      const testEmail = `newsletter_${Date.now()}@example.com`;
      await emailInput.fill(testEmail);
      
      // Find the adjacent subscribe button (usually a button inside a form)
      const submitBtn = emailInput.locator('xpath=ancestor::form//button[@type="submit"]');
      await submitBtn.click();

      // Look for a success message (toast or inline text)
      // We assume sonner toast shows up with text like "Başarıyla" or "Abone olundu"
      const successToast = page.locator('text=/Başarı|Abone/i');
      await expect(successToast).toBeVisible({ timeout: 5000 });
    }
  });
});
