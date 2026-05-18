import { test, expect } from '@playwright/test';

test.describe('Fitur Profile User', () => {

  test('User bisa mengedit dan menyimpan profil', async ({ page }) => {
    await page.goto('/profile/user-profile'); 

    const angkaRandom = Math.floor(Math.random() * 1000);
    const hpBaru = `081222333${angkaRandom}`;
    const alamatBaru = `Jalan Jatinangor No. ${angkaRandom}`;
    
    await page.getByText('Edit Profil').click();

    
    const inputHp = page.getByRole('textbox', { name: 'Nomor Telpon' });
    const inputAlamat = page.getByRole('textbox', { name: 'Alamat' });

    await inputHp.fill(hpBaru);
    await inputAlamat.fill(alamatBaru);
    
    await inputAlamat.blur();

    const tombolSimpan = page.getByRole('button', { name: 'Simpan Perubahan' });
    await expect(tombolSimpan).toBeEnabled();
    await tombolSimpan.click();

    const tombolYa = page.getByRole('button', { name: 'Ya', exact: true });
    await expect(tombolYa).toBeVisible();
    await tombolYa.click();

    await expect(page.getByText('Profil Berhasil Diperbarui')).toBeVisible(); 

    await expect(page).toHaveURL(/.*\/profile\/user-profile/, { timeout: 5000 });
  });

});