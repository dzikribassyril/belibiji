import { test, expect, acceptNextDialog } from './support/fixtures.js';

test('donasi best — ringkasan fokus kegiatan dan pembaruan tampil pada kampanye', async ({ page, api }) => {
  await page.goto('/campaign/campaign-test');
  await expect(page.getByRole('heading', { name: api.campaign.title, exact: true })).toBeVisible();
  await expect(page.getByText('Fokus: Restorasi lahan', { exact: true })).toBeVisible();
  await expect(page.getByText(api.campaign.summary, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pendataan awal' })).toBeVisible();
});

test('donasi best — jumlah dan pesan dikirim ke API lalu membuka Snap stub', async ({ page, api }) => {
  await page.goto('/campaign/campaign-test');
  await page.getByPlaceholder('Masukkan jumlah donasi').fill('10000');
  await page.getByPlaceholder('Tulis pesan atau doa Anda').fill('  Semoga lahan pulih  ');
  await page.getByRole('button', { name: /Donasi Sekarang/i }).click();
  await expect.poll(() => page.evaluate(() => window.__snapToken)).toBe('sandbox-test-token');
  const call = api.calls.find((c) => c.path.endsWith('/campaign/donations'));
  expect(JSON.parse(call.body)).toEqual({ campaignId: 'campaign-test', amount: 10000, message: 'Semoga lahan pulih' });
  expect(api.campaign.collectedAmount).toBe(250000);
});

test('donasi edge — nominal negatif ditolak dan pesan dibatasi 500 karakter', async ({ page, api }) => {
  await page.goto('/campaign/campaign-test');
  await expect(page.getByPlaceholder('Tulis pesan atau doa Anda')).toHaveAttribute('maxlength', '500');
  await page.getByPlaceholder('Masukkan jumlah donasi').fill('-1');
  const dialogPromise = acceptNextDialog(page); await page.getByRole('button', { name: /Donasi Sekarang/i }).click();
  expect(await dialogPromise).toContain('valid');
  expect(api.calls.some((c) => c.path.endsWith('/campaign/donations'))).toBe(false);
});

test('donasi worst — penolakan API tidak membuka pembayaran', async ({ page, api }) => {
  await page.route('**/api/v1/campaign/donations', (route) => route.fulfill({ status: 409, json: { message: 'Kampanye telah berakhir' } }));
  await page.goto('/campaign/campaign-test'); await page.getByPlaceholder('Masukkan jumlah donasi').fill('10000');
  const dialogPromise = acceptNextDialog(page); await page.getByRole('button', { name: /Donasi Sekarang/i }).click();
  expect(await dialogPromise).toBe('Kampanye telah berakhir');
  expect(await page.evaluate(() => window.__snapToken)).toBeUndefined();
});
