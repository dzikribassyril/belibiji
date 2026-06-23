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
    
    const tombolMasukan = page.getByRole('button', {name: 'Masukkan Keranjang'});
    await expect(tombolMasukan).toBeVisible();
    await tombolMasukan.click();

    const LihatKeranjang = page.getByRole('button', {name: 'Lihat Keranjang'});
    await expect(LihatKeranjang).toBeVisible();
    await LihatKeranjang.click();


    const tombolLanjutCheckout = page.getByRole('button', { name: 'Lanjut ke Checkout' });
    await expect(tombolLanjutCheckout).toBeVisible();
    await tombolLanjutCheckout.click();


    const inputNama = page.getByRole('textbox', { name: /Nama Lengkap/i });
    await inputNama.waitFor();
    await inputNama.fill('Alfarisy Test');

    await page.getByRole('textbox', { name: /Nomor Telepon/i }).fill('081299998888');
    await page.getByRole('textbox', { name: /Alamat Lengkap/i }).fill('Jalan Dayeuhkolot, Bandung');
    

    const tombolBayar = page.getByRole('button', { name: 'Lanjut ke Pembayaran' });
    await expect(tombolBayar).toBeEnabled();
    await tombolBayar.click();

    await expect(page).toHaveURL(/.*app\.sandbox\.midtrans\.com.*/, { timeout: 10000 });
    
  });

  test('User bisa beli langsung tanpa harus barang masuk ke keranjang', async ({ page }) => {
      
      await page.goto('/marketplace');

      await page.getByRole('button', { name: 'Beli Sekarang' }).first().click();

      const tombolModal = page.getByRole('button', {name: 'Lanjut ke Pembayaran'});
      await expect(tombolModal).toBeVisible();
      await tombolModal.click();

      const inputNama = page.getByRole('textbox', {name: /Nama Lengkap/i});
      await inputNama.waitFor();
      await inputNama.fill('Alfarisy Fast Track');

      await page.getByRole('textbox', { name: /Nomor Telepon/i }).fill('081211112222');
      await page.getByRole('textbox', { name: /Alamat Lengkap/i }).fill('Jalan Jatinangor, Sumedang');
      
      const tombolBayar = page.getByRole('button', { name: 'Lanjut ke Pembayaran' });
      await expect(tombolBayar).toBeEnabled();
      await tombolBayar.click();

      await expect(page).toHaveURL(/.*app\.sandbox\.midtrans\.com.*/, { timeout: 10000 });

    });
});