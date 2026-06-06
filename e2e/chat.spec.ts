import { test, expect } from '@playwright/test';
import { createTestUser, loginUser, createTestJob, supabaseAdmin } from './utils';

test.describe('Chat UI Flow', () => {
  test('customer and professional can send and receive messages', async ({ browser }) => {
    // 1. Setup Data
    const { email: custEmail, password: custPassword, user: custUser } = await createTestUser('CUSTOMER');
    const { email: proEmail, password: proPassword, user: proUser } = await createTestUser('PROFESSIONAL');
    const job = await createTestJob(custUser.id);
    
    // Create Chat Room manually
    const { data: room } = await supabaseAdmin.from('chat_rooms').insert({
      job_request_id: job.id,
      customer_id: custUser.id,
      professional_id: proUser.id
    }).select().single();

    // 2. Open two isolated browser contexts
    const customerContext = await browser.newContext();
    const proContext = await browser.newContext();
    
    const customerPage = await customerContext.newPage();
    const proPage = await proContext.newPage();

    // 3. Login both
    await loginUser(customerPage, custEmail, custPassword);
    await loginUser(proPage, proEmail, proPassword);

    // 4. Navigate to Chat Room
    await customerPage.goto(`/tr/messages/${room.id}`);
    await proPage.goto(`/tr/messages/${room.id}`);

    // Wait for chat UI to load
    await expect(customerPage.locator('input[placeholder*="Mesaj"]').first()).toBeVisible();
    await expect(proPage.locator('input[placeholder*="Mesaj"]').first()).toBeVisible();

    // 5. Customer sends a message
    const testMessage = 'Hello from customer E2E ' + Date.now();
    await customerPage.fill('input[placeholder*="Mesaj"]', testMessage);
    await customerPage.click('button[aria-label*="Gönder"]');

    // 6. Pro receives the message (realtime)
    const proMessageLocator = proPage.locator(`text=${testMessage}`);
    await expect(proMessageLocator).toBeVisible({ timeout: 10000 });

    // 7. Pro replies
    const replyMessage = 'Hello from pro E2E ' + Date.now();
    await proPage.fill('input[placeholder*="Mesaj"]', replyMessage);
    await proPage.click('button[aria-label*="Gönder"]');

    // 8. Customer receives the reply
    const custReplyLocator = customerPage.locator(`text=${replyMessage}`);
    await expect(custReplyLocator).toBeVisible({ timeout: 10000 });

    await customerContext.close();
    await proContext.close();
  });
});
