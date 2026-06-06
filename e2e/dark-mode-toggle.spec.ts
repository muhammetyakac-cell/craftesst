import { test, expect } from '@playwright/test';

test.describe('Theme Toggle', () => {
  test('should toggle dark mode and persist', async ({ page }) => {
    // 1. Ana sayfaya git
    await page.goto('/tr');

    // 2. Html tag'inde 'dark' class'ı var mı kontrol et (Default light olabilir)
    const htmlLocator = page.locator('html');
    const isDarkInitially = await htmlLocator.evaluate((el) => el.classList.contains('dark'));

    // 3. Theme Toggle butonunu bul (sr-only texte veya title'a göre)
    const toggleButton = page.getByRole('button', { name: /Toggle theme/i }).first();
    await expect(toggleButton).toBeVisible();

    // 4. Tıkla ve class değişti mi kontrol et
    await toggleButton.click();
    
    if (isDarkInitially) {
      await expect(htmlLocator).not.toHaveClass(/dark/);
    } else {
      await expect(htmlLocator).toHaveClass(/dark/);
    }

    // 5. Sayfayı yenile ve durumun kalıcı olduğunu gör
    await page.reload();

    if (isDarkInitially) {
      await expect(htmlLocator).not.toHaveClass(/dark/);
    } else {
      await expect(htmlLocator).toHaveClass(/dark/);
    }
  });
});
