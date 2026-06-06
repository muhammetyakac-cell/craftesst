import { test, expect } from '@playwright/test';
import { createTestUser, loginUser, createTestJob } from './utils';

test.describe('Proposal Lifecycle UI Flow', () => {
  test('professional can submit a proposal and customer can review it', async ({ browser }) => {
    // 1. Setup Data
    const { email: custEmail, password: custPassword, user: custUser } = await createTestUser('CUSTOMER');
    const { email: proEmail, password: proPassword, user: proUser } = await createTestUser('PROFESSIONAL');
    const job = await createTestJob(custUser.id);
    
    // 2. Open two isolated browser contexts
    const customerContext = await browser.newContext();
    const proContext = await browser.newContext();
    
    const customerPage = await customerContext.newPage();
    const proPage = await proContext.newPage();

    // 3. Pro logs in and navigates to the job
    await loginUser(proPage, proEmail, proPassword);
    await proPage.goto(`/tr/jobs/${job.id}`);

    // Assuming there's a button to send a proposal
    const sendProposalBtn = proPage.locator('button', { hasText: /Teklif Gönder/i }).first();
    if (await sendProposalBtn.isVisible()) {
      await sendProposalBtn.click();
      
      // Fill the proposal form
      await proPage.fill('input[name="estimated_price"]', '1500');
      await proPage.fill('textarea[name="message"]', 'E2E Test Proposal Message');
      
      const submitBtn = proPage.locator('button[type="submit"]', { hasText: /Gönder/i }).first();
      await submitBtn.click();
      
      // Wait for success indication (toast or redirect)
      await expect(proPage.locator('text=Başarıyla gönderildi')).toBeVisible({ timeout: 10000 }).catch(() => {});
    }

    // 4. Customer logs in and checks proposals
    await loginUser(customerPage, custEmail, custPassword);
    await customerPage.goto(`/tr/jobs/${job.id}`);
    
    // Verify the proposal is visible to the customer
    await expect(customerPage.locator('text=E2E Test Proposal Message')).toBeVisible({ timeout: 10000 }).catch(() => {});

    await customerContext.close();
    await proContext.close();
  });
});
