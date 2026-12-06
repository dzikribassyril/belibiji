import { test, expect, png, makeProduct } from './support/fixtures.js';

test('sertifikasi best — supplier mengirim metadata kelas dan dokumen multipart', async ({ page, api }) => {
  api.role = 'PETANI'; api.products = [];
  await page.goto('/supplier/supply-data');
  await page.getByLabel('Nama Produk', { exact: true }).fill('Benih Cabai Uji');
  await page.getByLabel('Varietas Benih', { exact: true }).selectOption('variety-test');
  await page.getByRole('switch', { name: 'Produk Memiliki Sertifikat Benih Resmi?' }).click();
  await page.getByLabel('Nomor sertifikat *', { exact: true }).fill('BPSB-TEST-001');
  await page.getByLabel('Lembaga penerbit *', { exact: true }).fill('Balai Pengujian');
  await page.getByLabel('Kelas benih *', { exact: false }).selectOption('BD');
  await page.locator('input[name="certificateFile"]').setInputFiles({ name: 'sertifikat.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Kirim Pengajuan', exact: true }).click();
  await expect(page.getByText('Pengajuan produk berhasil.', { exact: false })).toBeVisible();
  const call = api.calls.find((c) => c.method === 'POST' && c.path.endsWith('/products'));
  expect(call.body).toContain('name="certificateSeedClass"\r\n\r\nBD');
  expect(call.body).toContain('filename="sertifikat.png"');
  expect(call.headers['content-type']).toContain('multipart/form-data; boundary=');
});

test('sertifikasi edge — toggle keyboard dan metadata wajib memblokir submit', async ({ page, api }) => {
  api.role = 'PETANI'; api.products = [];
  await page.goto('/supplier/supply-data');
  const toggle = page.getByRole('switch', { name: 'Produk Memiliki Sertifikat Benih Resmi?' });
  await toggle.focus(); await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await page.getByLabel('Nama Produk', { exact: true }).fill('Benih Uji');
  await page.getByLabel('Varietas Benih', { exact: true }).selectOption('variety-test');
  await page.getByRole('button', { name: 'Kirim Pengajuan', exact: true }).click();
  expect(api.calls.some((c) => c.method === 'POST')).toBe(false);
});

test('sertifikasi worst — MIME salah dan file >5 MB diblokir di browser', async ({ page, api }) => {
  api.role = 'PETANI'; await page.goto('/supplier/supply-data');
  await page.getByRole('switch', { name: 'Produk Memiliki Sertifikat Benih Resmi?' }).click();
  const input = page.locator('input[name="certificateFile"]');
  await input.setInputFiles({ name: 'besar.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  await expect(page.getByRole('alert').filter({ hasText: 'maksimal 5 MB' })).toBeVisible();
  await input.setInputFiles({ name: 'run.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
  await expect(page.getByRole('alert').filter({ hasText: 'PDF, JPG, JPEG, atau PNG' })).toBeVisible();
  expect(api.calls.some((c) => c.method === 'POST')).toBe(false);
});

test('sertifikasi best — keputusan admin membawa revision dan catatan', async ({ page, api }) => {
  await page.goto('/admin/products/product-test');
  await page.getByRole('button', { name: 'Minta Revisi', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Catatan revisi wajib' })).toBeVisible();
  expect(api.calls.some((c) => c.path.endsWith('/review'))).toBe(false);
  await page.getByLabel('Catatan untuk supplier', { exact: false }).fill('Perbaiki nomor lot.');
  await page.getByRole('button', { name: 'Minta Revisi', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Keputusan berhasil disimpan' })).toBeVisible();
  const call = api.calls.find((c) => c.path.endsWith('/review'));
  expect(JSON.parse(call.body)).toEqual({ status: 'needs_revision', revision: 3, reviewNotes: 'Perbaiki nomor lot.' });
});

test('sertifikasi worst — HTTP 409 memaksa reload sebelum keputusan berikutnya', async ({ page, api }) => {
  await page.route('**/certification/review', (route) => route.fulfill({ status: 409, json: { message: 'Dokumen telah berubah. Muat ulang.' } }));
  await page.goto('/admin/products/product-test'); await page.getByRole('button', { name: 'Setujui Sertifikasi' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Dokumen telah berubah' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Setujui Sertifikasi' })).toBeDisabled();
  await page.getByRole('button', { name: 'Muat ulang dokumen' }).click();
  await expect(page.getByRole('button', { name: 'Setujui Sertifikasi' })).toBeEnabled();
});

test('sertifikasi worst — dokumen 403 memberi pesan dan tidak membuka pratinjau', async ({ page, api }) => {
  await page.route('**/certification/document', (route) => route.fulfill({ status: 403, json: { message: 'Akses dokumen ditolak.' } }));
  await page.goto('/admin/products/product-test'); await page.getByRole('button', { name: 'Lihat Dokumen', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Akses dokumen ditolak' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Pratinjau sertifikat benih' })).toHaveCount(0);
});

test('sertifikasi publik — metadata reviewed terlihat tanpa tombol dokumen privat', async ({ page, api }) => {
  api.products[0].certification.status = 'reviewed';
  await page.context().clearCookies(); await page.goto('/marketplace/product-test');
  const section = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Informasi Sertifikasi Benih' }) });
  await expect(section.getByText('BPSB-TEST-001', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lihat Dokumen', exact: true })).toHaveCount(0);
});

test('sertifikasi kedaluwarsa — admin tidak dapat menyetujui dokumen lama', async ({ page, api }) => {
  api.products = [makeProduct('product-test')]; api.products[0].certification.expiresAt = '2000-01-01';
  await page.goto('/admin/products/product-test');
  await expect(page.getByRole('button', { name: 'Setujui Sertifikasi' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Minta Revisi' })).toBeEnabled();
});
