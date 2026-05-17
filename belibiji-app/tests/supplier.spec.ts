import { test, expect } from '@playwright/test';

test.describe('Fitur Pendaftaran Supplier (Petani)', () => {

  test('Customer bisa mendaftar menjadi supplier', async ({ page }) => {
    
    page.on('dialog', async dialog => {
      console.log(`Alert muncul: ${dialog.message()}`);
      await dialog.accept(); 
    });

    await page.goto('/marketplace');

    await page.getByRole('button', { name: 'Daftar Jadi Supplier' }).click();

    await page.getByPlaceholder('Contoh: Kebun Berkah').fill('Kebun Edan');
    await page.getByPlaceholder('Contoh: Sumedang, Jawa Barat').fill('Edan Pisan');
    
    await page.getByPlaceholder('Contoh: Sumedang, Jawa Barat').blur();

    const tombolKirim = page.getByRole('button', { name: 'Kirim Pendaftaran' });
    await expect(tombolKirim).toBeEnabled();
    await tombolKirim.click();

    await expect(page.getByText('Pendaftaran Diproses ⏳')).toBeVisible({ timeout: 5000 });
    
  });

});