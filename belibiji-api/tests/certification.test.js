import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';

// Explicit opt-in: these integration tests must never use the application's .env database.
const testUrl = process.env.CERT_TEST_DATABASE_URL;
if (testUrl) {
  const url = new URL(testUrl);
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || !url.pathname.includes('test')) {
    throw new Error('CERT_TEST_DATABASE_URL must point to a local database whose name contains test.');
  }
  process.env.DATABASE_URL = testUrl;
  process.env.JWT_SECRET = 'certification-isolated-integration-test-only';
  process.env.SUPABASE_URL = 'http://127.0.0.1:59999';
  process.env.SUPABASE_ANON_KEY = 'unused-test-key';
}

describe.skipIf(!testUrl)('Sertifikasi benih — alur API dan database', () => {
  let app, prisma, supplierId, otherSupplierId, varietyId, warehouseId, ownerToken, otherToken, adminToken;
  const productIds = [];
  const userIds = [];
  const orderIds = [];
  const pdf = Buffer.from('%PDF-1.4\n% BeliBiji test document\n%%EOF');
  let certifiedId;
  const auth = (req, token = ownerToken) => req.set('Authorization', `Bearer ${token}`);
  const supplierPath = () => `/api/v1/supply/suppliers/${supplierId}/products`;
  const certFields = { hasCertificate: 'true', certificateNumber: 'DEMO-001', certificateIssuer: 'Lembaga Uji', certificateIssuedAt: '2025-01-01', certificateExpiresAt: '2099-01-01', certificateLotNumber: 'LOT-01' };
  const create = (certificate = false, overrides = {}, file = pdf, mime = 'application/pdf') => {
    let req = auth(request(app).post(supplierPath())).field({ varietyId, warehouseId, productName: 'Benih Cabai Uji', category: 'vegetable', price: '15000', quantity: '10', hasCertificate: 'false', ...(certificate ? certFields : {}), ...overrides });
    if (file && certificate) req = req.attach('certificateFile', file, { filename: mime === 'application/pdf' ? 'sertifikat.pdf' : 'sertifikat.txt', contentType: mime });
    return req;
  };
  const remember = (res) => { if (res.body.data?.productId) productIds.push(res.body.data.productId); return res; };
  const certificate = async (id = certifiedId) => (await auth(request(app).get(`/api/v1/product/${id}/certification`), adminToken)).body.data;
  const review = async (status, reviewNotes = '', revision) => auth(request(app).patch(`/api/v1/product/${certifiedId}/certification/review`), adminToken).send({ status, reviewNotes, revision: revision ?? (await certificate()).revision });

  beforeAll(async () => {
    prisma = (await import('../src/config/db.js')).default;
    app = express(); app.use(express.json());
    app.use('/api/v1/supply', (await import('../src/routes/supply.routes.js')).default);
    app.use('/api/v1/product', (await import('../src/routes/product.routes.js')).default);
    app.use('/api/v1/recommendations', (await import('../src/routes/recommendation.routes.js')).default);
    app.use((err, req, res, next) => res.status(err.statusCode || 500).json({ message: err.message }));
    for (const role of ['PETANI', 'PETANI', 'ADMIN']) {
      const user = await prisma.user.create({ data: { name: `Cert ${role}`, email: `cert-${crypto.randomUUID()}@example.test`, password: 'test-only', role } });
      userIds.push(user.userId);
    }
    [ownerToken, otherToken, adminToken] = userIds.map((userId) => jwt.sign({ userId }, process.env.JWT_SECRET));
    supplierId = (await prisma.supplier.create({ data: { userId: userIds[0], farmName: 'Kebun Uji', farmLocation: 'Bandung', verificationStatus: 'verified' } })).supplierId;
    otherSupplierId = (await prisma.supplier.create({ data: { userId: userIds[1], farmName: 'Kebun Lain', farmLocation: 'Bandung', verificationStatus: 'verified' } })).supplierId;
    varietyId = (await prisma.seedVariety.create({ data: { name: 'Cabai', plantType: 'Cabai' } })).varietyId;
    warehouseId = (await prisma.warehouse.create({ data: { name: 'Gudang Uji', location: 'Bandung' } })).warehouseId;
  }, 30000);

  afterAll(async () => {
    if (!prisma) return;
    await prisma.payment.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.order.deleteMany({ where: { orderId: { in: orderIds } } });
    if (supplierId) await prisma.product.deleteMany({ where: { supplierId } });
    await prisma.supplier.deleteMany({ where: { userId: { in: userIds } } });
    if (varietyId) await prisma.seedVariety.delete({ where: { varietyId } });
    if (warehouseId) await prisma.warehouse.delete({ where: { warehouseId } });
    await prisma.user.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.$executeRaw`REFRESH MATERIALIZED VIEW popular_products`;
    await prisma.$disconnect();
  });

  it('menerima produk tanpa sertifikat dan kompatibel dengan JSON lama', async () => {
    const res = remember(await auth(request(app).post(supplierPath())).send({ varietyId, warehouseId, productName: 'Tanpa sertifikat', category: 'other', price: 0, quantity: 0 }));
    expect(res.status).toBe(201); expect(res.body.data.certification).toBeNull();
    const published = await auth(request(app).patch(`/api/v1/product/${res.body.data.productId}`), adminToken).send({ status: 'ready', price: 10000, quantity: 2 });
    expect(published.status).toBe(200); expect(published.body.data.status).toBe('ready');
  });

  it('menolak metadata tidak lengkap, tanggal tidak valid, dan berkas kosong', async () => {
    for (const overrides of [{ certificateNumber: '' }, { certificateIssuer: '' }, { certificateIssuedAt: '2025-02-30' }, { certificateExpiresAt: '2024-01-01' }, { certificateIssuedAt: '2099-01-01' }, { hasCertificate: 'yes' }]) {
      expect((await create(true, overrides)).status).toBe(400);
    }
    expect((await create(true, {}, null)).status).toBe(400);
  });

  it('menolak tipe file, konten palsu, dan dokumen di atas 5 MB', async () => {
    expect((await create(true, {}, Buffer.from('text'), 'text/plain')).status).toBe(400);
    expect((await create(true, {}, Buffer.from('not a PDF'))).status).toBe(400);
    expect((await create(true, {}, Buffer.alloc(5 * 1024 * 1024 + 1))).status).toBe(413);
  });

  it('menyimpan sertifikat dan berkas dalam satu pengajuan berstatus pending', async () => {
    const res = remember(await create(true));
    expect(res.status).toBe(201); certifiedId = res.body.data.productId;
    expect(res.body.data.certification).toMatchObject({ number: 'DEMO-001', status: 'pending', revision: 1, documentName: 'sertifikat.pdf' });
    expect(res.body.data.certification.documentData).toBeUndefined();
    const bytes = await prisma.productCertification.findUnique({ where: { productId: certifiedId }, select: { documentData: true } });
    expect(Buffer.from(bytes.documentData).equals(pdf)).toBe(true);
  });

  it('menolak akses supplier lain dan pemeriksaan mandiri', async () => {
    expect((await auth(request(app).get(supplierPath()), otherToken)).status).toBe(403);
    expect((await auth(request(app).post(supplierPath()), otherToken).send({})).status).toBe(403);
    expect((await auth(request(app).patch(`${supplierPath()}/${certifiedId}`), otherToken).send({ hasCertificate: false })).status).toBe(403);
    expect((await auth(request(app).delete(`${supplierPath()}/${certifiedId}`), otherToken)).status).toBe(403);
    expect((await auth(request(app).patch(`/api/v1/product/${certifiedId}/certification/review`)).send({ status: 'reviewed', revision: 1 })).status).toBe(403);
    expect((await request(app).get(`/api/v1/product/${certifiedId}/certification/document`)).status).toBe(401);
    expect((await auth(request(app).get(`/api/v1/product/${certifiedId}/certification/document`), otherToken)).status).toBe(403);
    expect((await auth(request(app).get(`/api/v1/supply/suppliers/${otherSupplierId}/products/${certifiedId}/certification/document`), otherToken)).status).toBe(403);
  });

  it('berkas hanya dapat diunduh pemilik dan admin, respons publik tidak memuat berkas/catatan', async () => {
    for (const [path, token] of [[`${supplierPath()}/${certifiedId}/certification/document`, ownerToken], [`/api/v1/product/${certifiedId}/certification/document`, adminToken]]) {
      const res = await auth(request(app).get(path), token);
      expect(res.status).toBe(200); expect(res.headers['content-type']).toContain('application/pdf'); expect(res.headers['cache-control']).toContain('no-store');
      expect(Buffer.from(res.body).equals(pdf)).toBe(true);
    }
    const res = await request(app).get(`/api/v1/product/${certifiedId}`);
    expect(res.body.data.certification.number).toBe('DEMO-001');
    for (const key of ['documentData', 'documentName', 'reviewNotes', 'reviewedById']) expect(res.body.data.certification[key]).toBeUndefined();
  });

  it('memblokir publikasi sampai dokumen diperiksa', async () => {
    expect((await auth(request(app).patch(`/api/v1/product/${certifiedId}`), adminToken).send({ status: 'ready' })).status).toBe(400);
    expect((await review('needs_revision')).status).toBe(400);
    expect((await review('needs_revision', 'Nomor harus diperbaiki')).status).toBe(200);
    const res = await auth(request(app).get(supplierPath()));
    expect(res.body.data.find((p) => p.productId === certifiedId).certification.reviewNotes).toBe('Nomor harus diperbaiki');
  });

  it('menerima perbaikan metadata tanpa mewajibkan unggah ulang, menolak review versi lama', async () => {
    const revision = (await certificate()).revision;
    const res = await auth(request(app).patch(`${supplierPath()}/${certifiedId}`)).field({ ...certFields, certificateNumber: 'DEMO-002' });
    expect(res.status).toBe(200); expect(res.body.data.certification.status).toBe('pending'); expect(res.body.data.certification.reviewNotes).toBeNull();
    expect((await review('reviewed', '', revision)).status).toBe(409);
    expect((await review('reviewed')).status).toBe(200);
    const published = await auth(request(app).patch(`/api/v1/product/${certifiedId}`), adminToken).send({ status: 'ready' });
    expect(published.status).toBe(200); expect(published.body.data.certification.status).toBe('reviewed');
    const publicProduct = await request(app).get(`/api/v1/product/${certifiedId}`);
    expect(publicProduct.body.data.certification.number).toBe('DEMO-002');
  });

  it('mempertahankan pemeriksaan ketika hanya harga/stok berubah', async () => {
    const res = await auth(request(app).patch(`${supplierPath()}/${certifiedId}`)).send({ price: 20000, quantity: 20 });
    expect(res.status).toBe(200); expect(res.body.data.certification.status).toBe('reviewed'); expect(res.body.data.status).toBe('ready');
  });

  it('menyertakan metadata sertifikasi pada produk populer dan rekomendasi', async () => {
    const order = await prisma.order.create({ data: {
      customerId: userIds[0], totalPrice: 20000, shippingAddress: 'Alamat Uji', shippingCost: 0,
      orderItems: { create: { productId: certifiedId, quantity: 1, price: 20000 } },
      payment: { create: { paymentMethod: 'test', paymentStatus: 'paid' } },
    } });
    orderIds.push(order.orderId);
    await prisma.$executeRaw`REFRESH MATERIALIZED VIEW popular_products`;
    const popular = await request(app).get('/api/v1/product/popular');
    expect(popular.status).toBe(200);
    expect(popular.body.data.find((product) => product.productId === certifiedId).certification).toMatchObject({ number: 'DEMO-002', status: 'reviewed' });
    const similar = await request(app).get(`/api/v1/recommendations?productId=${productIds[0]}`);
    expect(similar.status).toBe(200);
    const certificate = similar.body.data.find((product) => product.productId === certifiedId).certification;
    expect(certificate).toMatchObject({ number: 'DEMO-002', status: 'reviewed' });
    expect(certificate.documentData).toBeUndefined();
    expect(certificate.reviewNotes).toBeUndefined();
  });

  it('mengembalikan produk tayang ke pengajuan saat sertifikat atau identitas produk berubah', async () => {
    const res = await auth(request(app).patch(`${supplierPath()}/${certifiedId}`)).field(certFields).attach('certificateFile', pdf, { filename: 'baru.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(200); expect(res.body.data.status).toBe('requested'); expect(res.body.data.certification.status).toBe('pending');
    // The view still contains this product; current product status must override its stale snapshot.
    const popular = await request(app).get('/api/v1/product/popular');
    expect(popular.status).toBe(200);
    expect(popular.body.data.some((product) => product.productId === certifiedId)).toBe(false);
    const similar = await request(app).get(`/api/v1/recommendations?productId=${productIds[0]}`);
    expect(similar.body.data.some((product) => product.productId === certifiedId)).toBe(false);
    await review('reviewed');
    await auth(request(app).patch(`/api/v1/product/${certifiedId}`), adminToken).send({ status: 'ready' });
    const changed = await auth(request(app).patch(`/api/v1/product/${certifiedId}`), adminToken).send({ productName: 'Benih Tomat Uji', status: 'ready' });
    expect(changed.status).toBe(200); expect(changed.body.data.status).toBe('requested'); expect(changed.body.data.certification.status).toBe('pending');
  });

  it('menolak persetujuan sertifikat kedaluwarsa', async () => {
    await auth(request(app).patch(`${supplierPath()}/${certifiedId}`)).field({ ...certFields, certificateExpiresAt: '2025-02-01' });
    expect((await review('reviewed')).status).toBe(400);
  });

  it('menghapus sertifikat secara konsisten saat supplier memilih belum memiliki', async () => {
    const res = await auth(request(app).patch(`${supplierPath()}/${certifiedId}`)).send({ hasCertificate: false });
    expect(res.status).toBe(200); expect(res.body.data.certification).toBeNull();
    expect((await auth(request(app).get(`${supplierPath()}/${certifiedId}/certification/document`))).status).toBe(404);
  });

  it('menghapus dokumen otomatis saat produk dihapus', async () => {
    const res = remember(await create(true)); const id = res.body.data.productId;
    expect((await auth(request(app).delete(`${supplierPath()}/${id}`))).status).toBe(200);
    expect(await prisma.productCertification.findUnique({ where: { productId: id } })).toBeNull();
  });
});
