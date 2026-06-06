import { expect, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { execSync } from 'child_process';

let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseServiceKey) {
  try {
    const statusOutput = execSync('npx supabase status -o env', { encoding: 'utf-8' });
    const lines = statusOutput.split('\n');
    lines.forEach(line => {
      if (line.startsWith('API_URL=')) supabaseUrl = line.split('=')[1].trim().replace(/"/g, '');
      if (line.startsWith('SERVICE_ROLE_KEY=')) supabaseServiceKey = line.split('=')[1].trim().replace(/"/g, '');
    });
  } catch (err) {
    console.warn('Could not fetch supabase status automatically. Ensure local supabase is running.');
  }
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

export async function createTestUser(role: 'CUSTOMER' | 'PROFESSIONAL' = 'CUSTOMER') {
  const email = `test_${Date.now()}_${Math.random().toString(36).substring(7)}@test.com`;
  const password = 'password123';
  
  const { data: auth, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });
  
  if (error) throw error;
  
  await supabaseAdmin.from('profiles').update({ role }).eq('id', auth.user!.id);
  
  if (role === 'PROFESSIONAL') {
    await supabaseAdmin.from('professionals').insert({
      id: auth.user!.id,
      user_id: auth.user!.id,
      display_name: 'Test Pro ' + Date.now(),
      city: 'Istanbul',
      postal_code: '34000',
      is_active: true
    });

    // Give tokens to professional
    await supabaseAdmin.from('token_transactions').insert({
      professional_id: auth.user!.id,
      amount: 100,
      type: 'GIFT',
      balance_before: 0,
      balance_after: 100
    });
    
    await supabaseAdmin.from('professionals').update({ token_balance: 100 }).eq('id', auth.user!.id);
  }
  
  return { email, password, user: auth.user! };
}

export async function loginUser(page: Page, email: string, password: string = 'password123') {
  await page.goto('/tr/login');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  // Wait for redirect to happen based on role
  await page.waitForURL(url => url.pathname.includes('/jobs') || url.pathname.includes('/feed'));
}

export async function createTestJob(customerId: string) {
  const { data, error } = await supabaseAdmin.from('job_requests').insert({
    user_id: customerId,
    category_id: 1, // Assume category 1 exists
    title: 'E2E Test Job ' + Date.now(),
    description: 'This is an E2E test job description',
    city: 'Istanbul',
    postal_code: '34000',
    urgency: 'NORMAL',
    status: 'OPEN'
  }).select().single();
  
  if (error) throw error;
  return data;
}

export async function createTestProposal(jobId: string, professionalId: string) {
  const { data, error } = await supabaseAdmin.from('proposals').insert({
    job_request_id: jobId,
    professional_id: professionalId,
    estimated_price: 1500,
    message: 'I can do this E2E test job.',
    token_spent: 3,
    status: 'PENDING'
  }).select().single();
  
  if (error) throw error;
  return data;
}
