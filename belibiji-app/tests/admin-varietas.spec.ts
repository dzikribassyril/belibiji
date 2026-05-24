import { test, expect } from '@playwright/test';

test.use({ 
  storageState: 'tests/playwright/.auth/admin.json',
});

test.describe('Fitur Manajemen Varietas Admin', () => {

  test('Admin bisa menambahkan varietas baru', async ({ page }) => {
    
    await page.goto('/admin');
    await expect(page.getByText('Selamat datang di panel admin BeliBiji. Berikut ringkasan data terkini.')).toBeVisible({ timeout: 10000 });

    await page.getByRole('link', { name: 'Varietas Benih', exact: true }).click();
    await expect(page.getByText('Kelola daftar varietas benih yang tersedia di sistem BeliBiji.')).toBeVisible({ timeout: 10000 });


    await page.getByRole('button', { name: /Tambah Varietas/i }).click();

    await page.getByRole('textbox', { name: /Contoh: Padi Rajalele/i }).fill('Padi Goat');
    await page.getByRole('textbox', { name: /Contoh: Padi, Sayuran, Buah/i }).fill('Padi');
    await page.getByRole('textbox', { name: /Contoh: Jawa Tengah/i }).fill('Jawa Barat');
    await page.getByRole('textbox', { name: /Contoh: Langka/i }).fill('Aman');
    await page.getByRole('textbox', { name: /Tambahkan detail/i }).fill('Padi kejuaraan persib');

    const tombolBuat = page.getByRole('button', { name: 'Tambah Varietas', exact: true });
    await expect(tombolBuat).toBeEnabled();
    await tombolBuat.click();

    await expect(page.getByRole('cell', { name: /Padi Goat/i }).first()).toBeVisible({ timeout: 5000 });
  });

});