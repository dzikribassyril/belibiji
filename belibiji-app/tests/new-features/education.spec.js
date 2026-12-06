import { test, expect, fillEducationForm, acceptNextDialog } from './support/fixtures.js';

test.describe('Edukasi — best scenario', () => {
  test('pencarian, kategori dan empty state dapat dikembalikan ke semua panduan', async ({ page, api }) => {
    await page.goto('/edukasi');
    await expect(page.getByRole('heading', { name: api.articles[0].title })).toBeVisible();
    const search = page.getByPlaceholder('Cari biji, suhu, kelembapan, media tanam...');
    await search.fill('penyimpanan'); await search.press('Enter');
    await expect(page).toHaveURL(/q=penyimpanan/);
    await expect(page.getByRole('heading', { name: api.articles[1].title })).toBeVisible();
    await expect(page.getByRole('heading', { name: api.articles[0].title })).toHaveCount(0);
    await search.fill('tidak-ada-qa-xyz');
    await expect(page.getByRole('heading', { name: 'Tidak Ada Panduan Ditemukan' })).toBeVisible();
    await search.fill('');
    await page.getByRole('button', { name: 'Penyimpanan', exact: true }).click();
    await expect(page).toHaveURL(/category=penyimpanan/);
    await expect(page.getByRole('heading', { name: api.articles[1].title })).toBeVisible();
  });
  test('tautan kategori langsung dan urutan populer tetap berfungsi setelah reload', async ({ page, api }) => {
    await page.goto('/edukasi?category=penyimpanan');
    await expect(page.getByRole('heading', { name: api.articles[1].title })).toBeVisible();
    await expect(page.getByRole('heading', { name: api.articles[0].title })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { name: api.articles[1].title })).toBeVisible();
    await page.goto('/edukasi'); await page.getByRole('combobox').selectOption('popular');
    await expect(page.locator('h3').first()).toHaveText(api.articles[1].title);
  });
  test('detail memuat langkah, mencatat view, like/unlike dan bookmark persisten', async ({ page, api }) => {
    const item = api.articles[0];
    await page.goto(`/edukasi/${item.articleId}`);
    await expect(page.getByRole('heading', { name: item.title, exact: true })).toBeVisible();
    await expect(page.getByText('Rendam benih sesuai jenisnya.', { exact: true })).toBeVisible();
    await expect.poll(() => api.calls.filter((c) => c.path.endsWith('/view')).length).toBeGreaterThan(0);
    await page.getByRole('button', { name: /Suka/ }).click();
    await expect.poll(() => api.calls.filter((c) => c.path.endsWith('/like')).length).toBe(1);
    await page.getByRole('button', { name: /Suka/ }).click();
    await expect.poll(() => api.calls.filter((c) => c.path.endsWith('/like')).length).toBe(2);
    await page.getByRole('button', { name: /☆ Simpan/ }).click();
    await page.reload(); await expect(page.getByRole('button', { name: /Tersimpan/ })).toBeVisible();
  });
  test('admin membuat mengubah menghapus artikel dan memverifikasi respons API', async ({ page, api }) => {
    await page.goto('/admin/edukasi');
    await page.getByRole('button', { name: /Tambah Materi/ }).click();
    await fillEducationForm(page);
    const createdResponse = page.waitForResponse((r) => r.url().endsWith('/education/admin/articles') && r.request().method() === 'POST');
    await page.locator('form button[type=submit]').click();
    expect((await createdResponse).status()).toBe(201);
    let row = page.getByRole('row').filter({ hasText: 'Materi Benih Uji Baru' });
    await expect(row).toBeVisible();
    await row.getByTitle('Edit Materi').click();
    await page.getByPlaceholder('Contoh: Panduan Menanam Benih Cabai...').fill('Materi Benih Uji Diperbarui');
    await page.locator('form button[type=submit]').click();
    row = page.getByRole('row').filter({ hasText: 'Materi Benih Uji Diperbarui' });
    await expect(row).toBeVisible();
    await page.reload(); await expect(row).toBeVisible();
    await row.getByTitle('Hapus Materi').click();
    await page.getByRole('button', { name: 'Ya, Hapus Permanen' }).click();
    await expect(row).toHaveCount(0);
    expect(api.articles.some((a) => a.title === 'Materi Benih Uji Diperbarui')).toBe(false);
    const saved = api.calls.find((c) => c.path.endsWith('/admin/articles') && c.method === 'POST');
    expect(saved.headers.authorization).toBe('Bearer new-features-test-token');
    expect(JSON.parse(saved.body)).toMatchObject({ title: 'Materi Benih Uji Baru', slug: 'materi-benih-uji-baru' });
  });
});

test.describe('Edukasi — edge dan worst scenario', () => {
  test('admin tidak mengirim formulir wajib kosong dan dapat membatalkan modal', async ({ page, api }) => {
    await page.goto('/admin/edukasi'); await page.getByRole('button', { name: /Tambah Materi/ }).click();
    await page.locator('form button[type=submit]').click();
    expect(api.calls.filter((c) => c.method === 'POST')).toHaveLength(0);
    await page.keyboard.press('Escape'); await expect(page.getByRole('heading', { name: 'Tambah Materi Edukasi Baru' })).toHaveCount(0);
  });
  test('artikel tidak dikenal menampilkan not found', async ({ page, api }) => {
    await page.goto('/edukasi/qa-not-found-article');
    await expect(page.getByText(/Materi Tidak Ditemukan|Artikel Tidak Ditemukan/i)).toBeVisible();
  });
  test('tamu diminta login sebelum menyukai artikel', async ({ page, api }) => {
    await page.context().clearCookies(); await page.goto(`/edukasi/${api.articles[0].articleId}`);
    const dialog = acceptNextDialog(page); await page.getByRole('button', { name: /Suka/ }).click();
    expect(await dialog).toContain('login');
    expect(api.calls.some((c) => c.path.endsWith('/like'))).toBe(false);
  });
  test('customer tidak dapat membuka halaman admin edukasi', async ({ page, api }) => {
    api.role = 'CUSTOMER'; await page.goto('/admin/edukasi');
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: /Tambah Materi/ })).toHaveCount(0);
  });
  test('API edukasi gagal tetap menampilkan materi fallback tanpa crash', async ({ page, api }) => {
    await page.route('**/api/v1/education/**', (route) => route.fulfill({ status: 503, json: { message: 'Service unavailable' } }));
    await page.goto('/edukasi');
    await expect(page.locator('h3').first()).toBeVisible();
    await expect(page.getByPlaceholder('Cari biji, suhu, kelembapan, media tanam...')).toBeEnabled();
  });
});
