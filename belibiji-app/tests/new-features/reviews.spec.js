import { test, expect, png, acceptNextDialog } from './support/fixtures.js';
import { openReview } from './support/review.js';

test('ulasan best — pembeli pesanan delivered membuka form dan mengirim teks', async ({ page, api }) => {
  await openReview(page, api);
  await page.route('**/api/v1/product/review', (route) => route.fulfill({ status: 201, json: { data: { reviewId: 'review-test', rating: 5, comment: 'Benih tumbuh baik', imageUrl: null } } }));
  await page.getByPlaceholder('Bagikan pengalaman Anda dengan produk ini...').fill('Benih tumbuh baik');
  const dialogPromise = acceptNextDialog(page); await page.getByRole('button', { name: 'Kirim Review', exact: true }).click();
  expect(await dialogPromise).toContain('berhasil');
  await expect(page.getByText('Review Anda', { exact: true })).toBeVisible();
});

test('ulasan edge — file bukan gambar dan gambar >5 MB ditolak', async ({ page, api }) => {
  await openReview(page, api); const file = page.locator('input[type=file]');
  await file.setInputFiles({ name: 'run.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
  await expect(page.getByText('Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.')).toBeVisible();
  await file.setInputFiles({ name: 'besar.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  await expect(page.getByText(/melebihi batas 5MB/)).toBeVisible();
});

test('ulasan edge — pilihan enam gambar dibatasi lima dan preview dapat dihapus', async ({ page, api }) => {
  await openReview(page, api);
  await page.locator('input[type=file]').setInputFiles(Array.from({ length: 6 }, (_, i) => ({ name: `lahan-${i}.png`, mimeType: 'image/png', buffer: png })));
  await expect(page.getByText('5 / 5 Foto', { exact: true })).toBeVisible();
  await expect(page.getByText(/Maksimal 5 foto/)).toBeVisible();
  await expect(page.getByAltText('Preview 1')).toBeVisible();
  await page.getByTitle('Hapus foto').first().click();
  await expect(page.getByText('4 / 5 Foto', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: /Preview/ })).toHaveCount(4);
});
