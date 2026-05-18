import { test, expect } from '@playwright/test';

test.describe('Fitur Checkout BeliBiji', () => {

  test('User bisa memasukkan barang ke keranjang dan checkout', async ({ page }) => {
    
    // 1. HANDLE ALERT OTOMATIS
    page.on('dialog', async dialog => {
      console.log(`Alert muncul: ${dialog.message()}`);
      await dialog.accept(); 
    });

    await page.goto('/marketplace');

    await page.getByRole('button', { name: '+ Keranjang' }).first().click();

    // 4. Masuk ke halaman keranjang & Checkout
    await page.getByRole('link', { name: '🛒' }).click();
    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();

    await page.getByRole('textbox', { name: /Nama Lengkap/i }).fill('Alfarisy Test');
    await page.getByRole('textbox', { name: /Nomor Telepon/i }).fill('081299998888');
    await page.getByRole('textbox', { name: /Alamat Lengkap/i }).fill('Jalan Dayeuhkolot, Bandung');
    

    const tombolBayar = page.getByRole('button', { name: 'Lanjut ke Pembayaran' });
    await expect(tombolBayar).toBeEnabled();
    await tombolBayar.click();

    await expect(page).toHaveURL(/.*app\.sandbox\.midtrans\.com.*/, { timeout: 10000 });
    
  });

});