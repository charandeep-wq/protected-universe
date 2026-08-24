import { test, expect } from '@playwright/test';

test.describe('End-to-End Personal Cloud Storage Critical User Flow', () => {
  test('Complete User Lifecycle Flow', async ({ page }) => {
    // 1. Register & Login Navigation
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: /Welcome Back|Create Storage Vault/i })).toBeVisible();

    // 2. Form toggle test
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page.getByText('Create Storage Vault')).toBeVisible();

    // 3. Register user
    const testEmail = `e2e_${Date.now()}@cloudstorage.private`;
    await page.getByPlaceholder('John Doe').fill('E2E Test User');
    await page.getByPlaceholder('name@domain.com').fill(testEmail);
    await page.getByPlaceholder('••••••••').fill('SecurePass123!');
    await page.getByRole('button', { name: 'Create Account' }).click();

    // 4. Verify Dashboard access
    await page.waitForURL('/dashboard');
    await expect(page.getByText('Storage Dashboard')).toBeVisible();

    // 5. Verify Navigation elements
    await expect(page.getByText('All Files')).toBeVisible();
    await expect(page.getByText('Text & Notes')).toBeVisible();
  });
});
