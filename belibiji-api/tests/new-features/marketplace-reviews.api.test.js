import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, png, testApp, testUser } from './support/http.js';
const db = vi.hoisted(() => ({ user: { findUnique: vi.fn() }, supplier: { findUnique: vi.fn() }, seedVariety: { findUnique: vi.fn() }, warehouse: { findUnique: vi.fn() }, product: { findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn(), create: vi.fn() }, productImage: { create: vi.fn() }, productReview: { findFirst: vi.fn(), create: vi.fn() }, orderItem: { findFirst: vi.fn() }, $queryRaw: vi.fn() }));
const storage = vi.hoisted(() => ({ upload: vi.fn(), getPublicUrl: vi.fn() }));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/config/supabase.js', () => ({ default: { storage: { from: () => storage } } }));
vi.mock('../../src/services/aiService.js', () => ({ analyzeSentiment: vi.fn().mockResolvedValue(null) }));
import router from '../../src/routes/product.routes.js';
const app = testApp({ product: router });
const base = '/api/v1/product';
const auth = (req) => req.set('Authorization', bearer());
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('JWT_SECRET', 'new-features-test-only');
  db.user.findUnique.mockResolvedValue(testUser()); db.product.findMany.mockResolvedValue([]); db.product.count.mockResolvedValue(0);
  db.product.findUnique.mockResolvedValue({ productId: 'product-test', status: 'ready' });
  db.supplier.findUnique.mockResolvedValue({ supplierId: 's1' }); db.seedVariety.findUnique.mockResolvedValue({ varietyId: 'v1' }); db.warehouse.findUnique.mockResolvedValue({ warehouseId: 'w1' });
  db.product.create.mockImplementation(async ({ data }) => ({ productId: 'product-test', ...data }));
  db.orderItem.findFirst.mockResolvedValue({ orderItemId: 'item-test', productId: 'product-test' }); db.productReview.findFirst.mockResolvedValue(null);
  db.productReview.create.mockImplementation(async ({ data }) => ({ reviewId: 'review-test', ...data }));
  storage.upload.mockResolvedValue({ error: null }); storage.getPublicUrl.mockReturnValue({ data: { publicUrl: 'https://storage.example.test/review.png' } });
});
afterEach(() => vi.unstubAllEnvs());
describe('Marketplace benih dan ulasan foto', () => {
  it.each(['butir', 'gram'])('admin menyimpan kemasan benih dalam %s dan catatan tanam', async (packageUnit) => {
    const res = await auth(request(app).post(base)).send({ supplierId: 's1', varietyId: 'v1', warehouseId: 'w1', productName: 'Benih Padi', category: 'grain', price: 15000, quantity: 10, packageQuantity: 100, packageUnit, plantingNote: 'Simpan di tempat kering.' });
    expect(res.status).toBe(201); expect(res.body.data).toMatchObject({ packageQuantity: 100, packageUnit, plantingNote: 'Simpan di tempat kering.' });
  });
  it.each([{ packageQuantity: 0, packageUnit: 'gram' }, { packageQuantity: -1, packageUnit: 'butir' }, { packageQuantity: 1.5, packageUnit: 'butir' }, { packageQuantity: 100, packageUnit: 'kg' }, { packageQuantity: 100 }, { packageUnit: 'gram' }])('menolak pasangan kuantitas/unit kemasan tidak sah %#', async (packaging) => {
    expect((await auth(request(app).post(base)).send({ supplierId: 's1', varietyId: 'v1', warehouseId: 'w1', productName: 'Benih', category: 'grain', price: 15000, quantity: 10, ...packaging })).status).toBe(400);
    expect(db.product.create).not.toHaveBeenCalled();
  });
  it('memfilter katalog publik ke status siap jual dengan kategori/search', async () => {
    const res = await request(app).get(base).query({ category: 'grain', search: 'Padi' });
    expect(res.status).toBe(200); expect(db.product.findMany.mock.calls[0][0].where).toMatchObject({ category: 'grain', status: { in: ['ready', 'out_of_stock'] } });
  });
  it('detail produk requested tersembunyi dari publik tetapi dapat dilihat admin', async () => {
    db.product.findUnique.mockResolvedValue({ productId: 'product-test', status: 'requested' });
    expect((await request(app).get(`${base}/product-test`)).status).toBe(404);
    expect((await auth(request(app).get(`${base}/admin/product-test`))).status).toBe(200);
  });
  it('menormalisasi BigInt penjualan dan memasukkan sertifikasi pada Benih Populer', async () => {
    db.$queryRaw.mockResolvedValue([{ productId: 'product-test', totalBought: 15n, reviewCount: 3n, avgRating: 4.5 }]);
    db.product.findMany.mockResolvedValue([{ productId: 'product-test', certification: { number: 'BPSB-01', seedClass: 'BD' } }]);
    const res = await request(app).get(`${base}/popular`).query({ minRating: 4, limit: 8 });
    expect(res.status).toBe(200); expect(res.body.data[0]).toMatchObject({ totalBought: 15, reviewCount: 3, certification: { seedClass: 'BD' } });
  });
  it.each([{ minRating: -1 }, { minRating: 5.1 }, { minRating: 'abc' }, { limit: 0 }, { limit: 101 }, { offset: -1 }])('menolak parameter populer di luar batas %#', async (query) => {
    expect((await request(app).get(`${base}/popular`).query(query)).status).toBe(400); expect(db.$queryRaw).not.toHaveBeenCalled();
  });
  it.each([1, 5])('pembeli membuat ulasan rating %s dengan foto tunggal', async (rating) => {
    db.user.findUnique.mockResolvedValue(testUser('CUSTOMER'));
    const res = await auth(request(app).post(`${base}/review`)).field({ orderItemId: 'item-test', rating: String(rating) }).attach('imageFile', png, { filename: 'lahan.png', contentType: 'image/png' });
    expect(res.status).toBe(201); expect(res.body.data).toMatchObject({ rating, imageUrl: 'https://storage.example.test/review.png', userId: 'user-test' });
    expect(db.orderItem.findFirst.mock.calls[0][0].where.order).toMatchObject({ customerId: 'user-test', orderStatus: 'delivered', payment: { paymentStatus: 'paid' } });
  });
  it.each([0, 6, 1.5, 'abc'])('menolak rating %j sebelum mengunggah foto', async (rating) => {
    expect((await auth(request(app).post(`${base}/review`)).send({ orderItemId: 'item-test', rating })).status).toBe(400);
    expect(storage.upload).not.toHaveBeenCalled(); expect(db.productReview.create).not.toHaveBeenCalled();
  });
  it('menolak bukan pemilik/pesanan belum diterima atau belum paid', async () => {
    db.user.findUnique.mockResolvedValue(testUser('CUSTOMER'));
    db.orderItem.findFirst.mockResolvedValue(null);
    expect((await auth(request(app).post(`${base}/review`)).send({ orderItemId: 'item-test', rating: 5 })).status).toBe(403);
    expect(db.productReview.create).not.toHaveBeenCalled();
  });
  it('menolak ulasan ganda untuk orderItem yang sama', async () => {
    db.user.findUnique.mockResolvedValue(testUser('CUSTOMER'));
    db.productReview.findFirst.mockResolvedValue({ reviewId: 'existing' });
    expect((await auth(request(app).post(`${base}/review`)).send({ orderItemId: 'item-test', rating: 5 })).status).toBe(400);
    expect(db.productReview.create).not.toHaveBeenCalled();
  });
  it('menolak tamu dan field images yang bukan kontrak imageFile', async () => {
    expect((await request(app).post(`${base}/review`).send({ orderItemId: 'item-test', rating: 5 })).status).toBe(401);
    const res = await auth(request(app).post(`${base}/review`)).field({ orderItemId: 'item-test', rating: '5' }).attach('images', png, 'lahan.png');
    expect(res.status).toBeGreaterThanOrEqual(400); expect(res.body.code).toBe('LIMIT_UNEXPECTED_FILE'); expect(db.productReview.create).not.toHaveBeenCalled();
  });
  it.each(['http://example.test/a.png', 'javascript:alert(1)'])('menolak URL gambar produk tidak aman %s', async (imageUrl) => {
    expect((await auth(request(app).post(`${base}/admin/product-test/images`)).send({ imageUrl, imageType: 'benih' })).status).toBe(400);
    expect(db.productImage.create).not.toHaveBeenCalled();
  });
});
