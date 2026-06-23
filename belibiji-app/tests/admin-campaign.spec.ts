import { test, expect } from '@playwright/test';

test.use({ 
  storageState: 'tests/playwright/.auth/admin.json',
});

test.describe('Fitur Manajemen Campaign Admin', () => {

  test('Admin bisa menambahkan campaign baru', async ({ page }) => {
    
    await page.goto('/admin');
    await expect(page.getByText('Selamat datang di panel admin BeliBiji. Berikut ringkasan data terkini.')).toBeVisible({ timeout: 10000 });

    await page.getByRole('link', { name: 'Campaign', exact: true }).click();
    await expect(page.getByText('Kelola campaign konservasi benih dan pantau statistik donasi.')).toBeVisible({ timeout: 10000 });


    const tombolBukaForm = page.getByRole('button', { name: /Buat Campaign/i });
    await expect(tombolBukaForm).toBeVisible();
    await tombolBukaForm.click();

    await page.getByRole('textbox', { name: /Contoh: Konservasi Benih/i }).fill('Selamatkan desa dari dolar');
    await page.getByPlaceholder('10000000').fill('5000000');
    await page.getByRole('textbox', { name: /Deskripsi campaign/i }).fill('Di desa aja ga pake dolar kok');

    await page.getByRole('textbox').nth(2).fill('2026-05-24');
    await page.getByRole('textbox').nth(3).fill('2026-12-31');

    await page.getByRole('combobox').nth(1).selectOption({ index: 1 });

    const fileInput = page.locator('input[type="file"]');
    
    const tombolSubmit = page.getByRole('button', { name: 'Buat Campaign', exact: true });
    
    await expect(tombolSubmit).toBeEnabled();
    await tombolSubmit.click();

    await expect(page.getByText('Selamatkan desa dari dolar').first()).toBeVisible({ timeout: 5000 });
  });

});