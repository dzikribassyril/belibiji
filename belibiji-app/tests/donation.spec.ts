import { test, expect } from '@playwright/test';

test.describe('Fitur Donasi BeliBiji', () => {

  test('User bisa melakukan donasi ke kampanye', async ({ page }) => {
    
    await page.goto('/campaign');

    await page.getByRole('img', { name: 'S.O.S: Selamatkan Gula Merah' }).click();

    await page.getByPlaceholder('Masukkan jumlah donasi').fill('150000');
    await page.getByRole('textbox', { name: 'Tulis pesan atau doa Anda' }).fill('Semoga lekas membaik dan berkah!');

    const tombolDonasi = page.getByRole('button', { name: 'Donasi Sekarang' });
    await expect(tombolDonasi).toBeEnabled();
    await tombolDonasi.click();

    await expect(page).toHaveURL(/.*app\.sandbox\.midtrans\.com.*/, { timeout: 10000 });
    
  });

});