import { test, expect } from '@playwright/test';

test.use({ 
  storageState: 'tests/playwright/.auth/admin.json',
});

test.describe('Fitur Manajemen Produk Admin', () => {

  test('Admin bisa menambahkan produk baru', async ({ page }) => {
    
    await page.goto('/admin');
    await expect(page.getByText('Selamat datang di panel admin BeliBiji. Berikut ringkasan data terkini.')).toBeVisible({ timeout: 10000 });

    await page.getByRole('link', { name: 'Produk', exact: true }).click();
    await expect(page.getByText('Kelola katalog produk benih yang tersedia di marketplace.')).toBeVisible({ timeout: 10000 });


    await page.getByRole('button', { name: /Tambah Produk/i }).click();

    await page.getByRole('textbox', { name: /Contoh: Benih Padi/i }).fill('Padi Sehat');
    await page.getByPlaceholder('50000').fill('25000');
    await page.getByPlaceholder('100').fill('30');
    await page.getByRole('textbox', { name: /Deskripsi produk/i }).fill('Padi Bermanfaat dan sangat unggul.');

    await page.getByRole('combobox').nth(2).selectOption({ index: 1 });
    await page.getByRole('combobox').nth(3).selectOption({ index: 1 });
    await page.getByRole('combobox').nth(4).selectOption({ index: 1 });
    await page.getByRole('combobox').nth(5).selectOption({ index: 1 });
    await page.locator('div:nth-child(9) > .w-full').selectOption({ index: 1 });

    const fileInput = page.locator('input[type="file"]');

    const tombolBuat = page.getByRole('button', { name: 'Buat Produk' });
    await expect(tombolBuat).toBeEnabled();
    await tombolBuat.click();

    await expect(page.getByRole('cell', { name: /Padi Sehat/i }).first()).toBeVisible({ timeout: 5000 });
  });

});