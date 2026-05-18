import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Fitur Authentication (Auth)', () => {

  test('Fitur Register User BeliBiji berjalan lancar', async ({ page }) => {
    const emailUnik = `alfarisy+${Date.now()}@gmail.com`;

    await page.goto('/'); 
    await page.getByRole('link', { name: 'Daftar' }).click();

    await page.getByRole('textbox', { name: 'Nama Lengkap' }).fill('Alfarisy');
    await page.getByRole('textbox', { name: 'Email' }).fill(emailUnik); 
    await page.getByRole('textbox', { name: 'Kata Sandi', exact: true }).fill('rahasia123');
    await page.getByRole('textbox', { name: 'Konfirmasi Kata Sandi' }).fill('rahasia123');
    await page.getByRole('textbox', { name: 'Nomor HP' }).fill('08123467832');
    await page.getByRole('textbox', { name: 'Alamat' }).fill('Jalan Dayeuhkolot');
    await page.getByRole('textbox', { name: 'Kota' }).fill('Bandung');
    await page.getByRole('textbox', { name: 'Provinsi' }).fill('Jawa Barat');

    await page.getByRole('button', { name: 'Daftar' }).click();

    await expect(page.getByText('User created! Please check your email to verify your account.')).toBeVisible(); 
  });

  test('Fitur Login User BeliBiji berjalan lancar', async ({ page }) => {
    await page.goto('/'); 
    await page.getByRole('link', { name: 'Masuk' }).click();
    await expect(page).toHaveURL('/auth/login');

    await page.locator('input[type="email"]').fill('awokawok@gmail.com');
    await page.locator('input[type="password"]').fill('rahasia123');

    const tombolMasuk = page.getByRole('button', { name: 'Masuk' });

    await expect(tombolMasuk).toBeEnabled();
    await tombolMasuk.click();

    await page.waitForURL('/');
    await page.goto('/marketplace');
    await expect(page.getByRole('heading', { name: 'Jual Beli Benih dan Hasil Panen' })).toBeVisible();
  });

});