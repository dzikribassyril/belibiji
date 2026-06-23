import { test as setup, expect } from '@playwright/test';

const authFile = 'tests/playwright/.auth/customer.json';

setup('Global Setup: Login Sekali', async ({ page }) => {
    await page.goto('/'); 
    await page.getByRole('link', { name: 'Masuk' }).click();
    await expect(page).toHaveURL('/auth/login');

    await page.locator('input[type="email"]').fill('hamud123@example.com');
    await page.locator('input[type="password"]').fill('rahasia123');

    const tombolMasuk = page.getByRole('button', { name: 'Masuk' });

    await expect(tombolMasuk).toBeEnabled();
    await tombolMasuk.click();

    await page.waitForURL('/');
    await page.goto('/marketplace');
    await expect(page.getByRole('heading', { name: 'Jual Beli Benih dan Hasil Panen' })).toBeVisible();

    await page.waitForTimeout(2000);

    await page.context().storageState({ path: authFile });
});