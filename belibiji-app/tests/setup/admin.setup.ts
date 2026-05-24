import { test as setup, expect } from '@playwright/test';

const authFile = 'tests/playwright/.auth/admin.json';

setup('Global Setup: Login Admin', async ({ page }) => {
    await page.goto('/'); 
    await page.getByRole('link', { name: 'Masuk' }).click();
    await expect(page).toHaveURL('/auth/login');

    await page.locator('input[type="email"]').fill('ahongz@gmail.com');
    await page.locator('input[type="password"]').fill('rahasia123');

    const tombolMasuk = page.getByRole('button', { name: 'Masuk' });

    await expect(tombolMasuk).toBeEnabled();
    await tombolMasuk.click();

    await page.waitForURL('/');
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    await page.waitForTimeout(2000);

    await page.context().storageState({ path: authFile });
});