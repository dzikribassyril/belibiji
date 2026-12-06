// Open bugs: assert intended behavior normally. Do not convert to test.fail(),
// skip(), retries or success assertions that hide API/persistence problems.
import { test, expect, png, fillEducationForm, makeArticle } from './support/fixtures.js';
import { openReview } from './support/review.js';

test('BUG-EDU-06 API create 503 tidak boleh dilaporkan sebagai sukses lokal', async ({ page, api }) => {
  await page.route('**/education/admin/articles', (route) => route.fulfill({ status: 503, json: { message: 'Database unavailable' } }));
  await page.goto('/admin/edukasi'); await page.getByRole('button', { name: /Tambah Materi/ }).click(); await fillEducationForm(page);
  const response = page.waitForResponse((r) => r.url().endsWith('/education/admin/articles') && r.request().method() === 'POST');
  await page.locator('form button[type=submit]').click(); expect((await response).status()).toBe(503);
  await expect(page.getByText('Materi edukasi baru berhasil ditambahkan!', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Tambah Materi Edukasi Baru' })).toBeVisible();
});

test('BUG-EDU-07 delete API gagal tidak boleh menyembunyikan artikel setelah reload', async ({ page, api }) => {
  const title = api.articles[0].title;
  await page.route('**/education/admin/articles/*', (route) => route.fulfill({ status: 409, json: { message: 'Artikel masih digunakan' } }));
  await page.goto('/admin/edukasi'); await page.getByRole('row').filter({ hasText: title }).getByTitle('Hapus Materi').click();
  await page.getByRole('button', { name: 'Ya, Hapus Permanen' }).click(); await page.reload();
  await expect(page.getByRole('row').filter({ hasText: title })).toBeVisible();
});

test('BUG-EDU-08 unggah artikel harus memakai satu imageFile tanpa field image ganda', async ({ page, api }) => {
  let body = '';
  await page.route('**/education/admin/articles', async (route) => { body = route.request().postData(); await route.fulfill({ status: 201, json: { data: makeArticle('created-upload') } }); });
  await page.goto('/admin/edukasi'); await page.getByRole('button', { name: /Tambah Materi/ }).click(); await fillEducationForm(page);
  await page.locator('form input[type=file]').setInputFiles({ name: 'benih.png', mimeType: 'image/png', buffer: png });
  await page.locator('form button[type=submit]').click();
  await expect.poll(() => body.length).toBeGreaterThan(0);
  expect(body).toContain('name="imageFile"'); expect(body).not.toContain('name="image"');
});

test('BUG-REV-01 unggah foto ulasan harus sesuai kontrak satu imageFile', async ({ page, api }) => {
  await openReview(page, api); let body = '';
  await page.route('**/api/v1/product/review', async (route) => { body = route.request().postData(); await route.fulfill({ status: 400, json: { message: 'Unexpected field' } }); });
  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('input[type=file]').setInputFiles({ name: 'lahan.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Kirim Review', exact: true }).click();
  await expect.poll(() => body.length).toBeGreaterThan(0);
  expect(body).toContain('name="imageFile"'); expect(body).not.toContain('name="images"');
});

test('BUG-AI-02 kegagalan rekomendasi harus memberikan pesan kegagalan yang terlihat', async ({ page, api }) => {
  await page.route('**/recommendations/agronomic', (route) => route.fulfill({ status: 503, json: { message: 'Layanan AI tidak tersedia' } }));
  await page.goto('/marketplace');
  const section = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Temukan benih yang cocok' }) });
  const response = page.waitForResponse((r) => r.url().endsWith('/recommendations/agronomic'));
  await section.getByRole('button', { name: 'Cari rekomendasi' }).click(); await response;
  await expect(section.getByText(/tidak tersedia|Gagal mencari|gagal mengambil/i)).toBeVisible();
});

test('DEV-EDU-09 satu kunjungan detail seharusnya mencatat view satu kali', async ({ page, api }) => {
  await page.goto(`/edukasi/${api.articles[0].articleId}`);
  await expect(page.getByText('Rendam benih sesuai jenisnya.', { exact: true })).toBeVisible();
  await expect.poll(() => api.calls.filter((c) => c.path.endsWith('/view')).length).toBe(1);
});
