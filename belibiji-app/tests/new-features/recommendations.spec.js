import { test, expect } from './support/fixtures.js';
const section = (page) => page.locator('section').filter({ has: page.getByRole('heading', { name: 'Temukan benih yang cocok' }) });

test('AI best — mengirim input numerik dan menampilkan hasil model RF', async ({ page, api }) => {
  await page.goto('/marketplace'); const form = section(page);
  await form.getByLabel('Suhu udara (°C)').fill('27.5'); await form.getByLabel('Hujan (mm/bulan)').fill('220');
  await form.getByLabel('Ketinggian (mdpl)').fill('600'); await form.getByLabel('pH tanah').fill('6.2');
  await form.getByLabel('Kategori').selectOption('vegetable'); await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  await expect(form.getByText('Diperingkat oleh model ML: ecocrop-synthetic-v1.')).toBeVisible();
  await expect(form.getByText('Benih Cabai Uji', { exact: true })).toBeVisible();
  const call = api.calls.find((c) => c.path.endsWith('/recommendations/agronomic'));
  expect(JSON.parse(call.body)).toEqual({ temperature: 27.5, rainfall: 220, altitude: 600, soilPh: 6.2, category: 'vegetable' });
});

test('AI edge — batas inklusif dan kategori opsional dikirim tanpa nilai palsu', async ({ page, api }) => {
  await page.goto('/marketplace'); const form = section(page);
  await form.getByLabel('Suhu udara (°C)').fill('-10'); await form.getByLabel('Hujan (mm/bulan)').fill('0');
  await form.getByLabel('Ketinggian (mdpl)').fill('9000'); await form.getByLabel('pH tanah').fill('14');
  await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  await expect.poll(() => api.calls.filter((c) => c.path.endsWith('/agronomic')).length).toBe(1);
  expect(JSON.parse(api.calls.find((c) => c.path.endsWith('/agronomic')).body)).toEqual({ temperature: -10, rainfall: 0, altitude: 9000, soilPh: 14 });
});

test('AI worst — input di luar rentang diblokir sebelum request', async ({ page, api }) => {
  await page.goto('/marketplace'); const form = section(page), ph = form.getByLabel('pH tanah');
  await ph.fill('14.1'); await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  expect(await ph.evaluate((input) => input.validity.rangeOverflow)).toBe(true);
  expect(api.calls.some((c) => c.path.endsWith('/agronomic'))).toBe(false);
});

test('AI worst — saat menunggu respons tombol tidak mengirim dua request', async ({ page, api }) => {
  let release;
  const wait = new Promise((resolve) => { release = resolve; });
  let calls = 0;
  await page.route('**/recommendations/agronomic', async (route) => { calls++; await wait; await route.fulfill({ json: { data: [], model: 'ecocrop-synthetic-v1' } }); });
  await page.goto('/marketplace'); const form = section(page);
  try {
    await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
    await expect(form.getByRole('button', { name: 'Mencari...' })).toBeDisabled();
    expect(calls).toBe(1);
  } finally { release(); }
  await expect(form.getByRole('button', { name: 'Cari rekomendasi' })).toBeEnabled();
});

test('AI fallback — label menjelaskan ketika model sedang tidak tersedia', async ({ page, api }) => {
  await page.route('**/recommendations/agronomic', (route) => route.fulfill({ json: { data: [], model: 'rules-fallback' } }));
  await page.goto('/marketplace'); const form = section(page);
  await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  await expect(form.getByText('Skor aturan digunakan sementara layanan model tidak tersedia.')).toBeVisible();
});

test('AI worst — HTTP 503 mengembalikan tombol aktif dan menghapus hasil basi', async ({ page, api }) => {
  await page.goto('/marketplace'); const form = section(page);
  await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  await expect(form.getByText('Benih Cabai Uji', { exact: true })).toBeVisible();
  await page.route('**/recommendations/agronomic', (route) => route.fulfill({ status: 503, json: { message: 'Layanan AI belum tersedia' } }));
  await form.getByRole('button', { name: 'Cari rekomendasi' }).click();
  await expect(form.getByText('Benih Cabai Uji', { exact: true })).toHaveCount(0);
  await expect(form.getByRole('button', { name: 'Cari rekomendasi' })).toBeEnabled();
});
