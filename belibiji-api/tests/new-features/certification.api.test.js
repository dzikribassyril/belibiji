import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, pdf, png, testApp, testUser } from './support/http.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() }, supplier: { findUnique: vi.fn() }, seedVariety: { findUnique: vi.fn() }, warehouse: { findUnique: vi.fn() },
  product: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() }, productCertification: { findUnique: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(), $queryRaw: vi.fn(),
}));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/config/supabase.js', () => ({ default: {} }));
import productRouter from '../../src/routes/product.routes.js';
import supplyRouter from '../../src/routes/supply.routes.js';

const app = testApp({ product: productRouter, supply: supplyRouter });
const certPath = '/api/v1/product/product-test/certification';
const supplyPath = '/api/v1/supply/suppliers/supplier-test/products';
const certFields = { hasCertificate: 'true', certificateNumber: 'BPSB-TEST-001', certificateIssuer: 'Balai Pengujian', certificateSeedClass: 'BR', certificateIssuedAt: '', certificateExpiresAt: '', certificateLotNumber: '' };
let current;
const auth = (req) => req.set('Authorization', bearer());
const review = (body = { status: 'reviewed', revision: 3 }) => auth(request(app).patch(`${certPath}/review`)).send(body);
// Prisma boundary stub honors production select clauses, including private fields.
const project = (value, select) => value == null ? value : !select ? value : Object.fromEntries(Object.entries(select).filter(([, enabled]) => enabled).map(([key, enabled]) => [key, enabled === true ? value?.[key] : value?.[key] == null ? null : project(value[key], enabled.select)]));
const submit = (overrides = {}, file = pdf, mime = 'application/pdf') => {
  let req = auth(request(app).post(supplyPath)).field({ varietyId: 'variety-test', warehouseId: 'warehouse-test', productName: 'Benih Cabai Uji', category: 'vegetable', price: '10000', quantity: '10', ...certFields, ...overrides });
  if (file) req = req.attach('certificateFile', file, { filename: 'sertifikat.pdf', contentType: mime });
  return req;
};

beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('JWT_SECRET', 'new-features-test-only');
  current = { productId: 'product-test', supplierId: 'supplier-test', status: 'ready', certification: { ...certFields, number: 'BPSB-TEST-001', issuer: 'Balai Pengujian', seedClass: 'BR', issuedAt: null, expiresAt: null, status: 'pending', revision: 3, documentName: 'sertifikat.pdf', documentMime: 'application/pdf', documentData: pdf, reviewNotes: 'internal-only', reviewedById: 'admin-private' } };
  db.user.findUnique.mockResolvedValue(testUser());
  db.supplier.findUnique.mockResolvedValue({ supplierId: 'supplier-test', userId: 'user-test', verificationStatus: 'verified' });
  db.seedVariety.findUnique.mockResolvedValue({ varietyId: 'variety-test' }); db.warehouse.findUnique.mockResolvedValue({ warehouseId: 'warehouse-test' });
  db.product.findUnique.mockImplementation(async ({ select, include }) => current && (select ? project(current, select) : { ...current, certification: include?.certification?.select ? project(current.certification, include.certification.select) : current.certification }));
  db.productCertification.findUnique.mockImplementation(async ({ select }) => current?.certification && project(current.certification, select));
  db.productCertification.update.mockImplementation(async ({ data, select }) => project({ ...current.certification, ...data, revision: current.certification.revision + 1 }, select));
  db.product.create.mockImplementation(async ({ data, include }) => ({ productId: 'created-test', ...data, certification: data.certification ? project(data.certification.create, include.certification.select) : null }));
  db.product.update.mockImplementation(async ({ data }) => ({ ...current, ...data }));
  db.$transaction.mockImplementation(async (fn) => fn(db)); db.$queryRaw.mockResolvedValue([]);
});
afterEach(() => vi.unstubAllEnvs());

describe('Sertifikasi API — best dan edge scenario', () => {
  it.each(['BR', 'BP', 'BD'])('menerima kelas %s dengan tanggal/lot opsional', async (seedClass) => {
    const res = await submit({ certificateSeedClass: seedClass });
    expect(res.status).toBe(201); expect(res.body.data.certification).toMatchObject({ number: 'BPSB-TEST-001', seedClass, status: 'pending', issuedAt: null, expiresAt: null, lotNumber: null });
    expect(res.body.data.certification.documentData).toBeUndefined();
    expect(db.product.create.mock.calls[0][0].data.certification.create.documentData).toEqual(pdf);
  });
  it('menerima metadata tepat pada batas 120/200/120 karakter', async () => {
    const res = await submit({ certificateNumber: 'N'.repeat(120), certificateIssuer: 'P'.repeat(200), certificateLotNumber: 'L'.repeat(120) });
    expect(res.status).toBe(201); expect(res.body.data.certification.number).toHaveLength(120);
  });
  it('menerima PNG dan ukuran PDF satu byte di bawah 5 MB', async () => {
    expect((await submit({}, png, 'image/png')).status).toBe(201);
    const exact = Buffer.alloc(5 * 1024 * 1024 - 1); pdf.copy(exact);
    expect((await submit({}, exact)).status).toBe(201);
  });
  it('menyimpan hasil tinjauan, identitas admin dan kenaikan revisi secara transaksional', async () => {
    const res = await review({ status: 'reviewed', reviewNotes: ' Sesuai dokumen ', revision: 3 });
    expect(res.status).toBe(200); expect(res.body.data).toMatchObject({ status: 'reviewed', reviewNotes: 'Sesuai dokumen', revision: 4 });
    expect(db.$queryRaw).toHaveBeenCalledOnce();
    expect(db.productCertification.update.mock.calls[0][0].data.reviewedById).toBe('user-test');
    expect(db.product.update).not.toHaveBeenCalled(); // Approval does not auto-publish.
  });
  it.each(['ready', 'out_of_stock'])('permintaan revisi menarik produk %s dari publikasi', async (status) => {
    current.status = status;
    expect((await review({ status: 'needs_revision', reviewNotes: 'Perbaiki nomor lot', revision: 3 })).status).toBe(200);
    expect(db.product.update).toHaveBeenCalledWith({ where: { productId: 'product-test' }, data: { status: 'requested' } });
  });
  it('memungkinkan catatan tepat 2000 karakter', async () => {
    expect((await review({ status: 'needs_revision', reviewNotes: 'A'.repeat(2000), revision: 3 })).status).toBe(200);
  });
  it('mengunduh byte asli dengan header privat dan nama file aman', async () => {
    const res = await auth(request(app).get(`${certPath}/document`));
    expect(res.status).toBe(200); expect(res.body).toEqual(pdf);
    expect(res.headers).toMatchObject({ 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
    expect(res.headers['content-disposition']).toContain('attachment; filename="sertifikat.pdf"');
  });
  it('metadata publik memilih field sertifikat tanpa dokumen dan catatan internal', async () => {
    const res = await request(app).get('/api/v1/product/product-test');
    expect(res.status).toBe(200); expect(res.body.data.certification.number).toBe('BPSB-TEST-001');
    for (const key of ['documentData', 'documentName', 'reviewNotes', 'reviewedById', 'revision']) expect(res.body.data.certification).not.toHaveProperty(key);
  });
});

describe('Sertifikasi API — worst scenario', () => {
  it.each([
    ['nomor kosong', { certificateNumber: '' }], ['penerbit whitespace', { certificateIssuer: '   ' }], ['nomor >120', { certificateNumber: 'x'.repeat(121) }], ['penerbit >200', { certificateIssuer: 'x'.repeat(201) }], ['lot >120', { certificateLotNumber: 'x'.repeat(121) }], ['kelas BS', { certificateSeedClass: 'BS' }], ['tanggal palsu', { certificateIssuedAt: '2025-02-30' }], ['tanggal masa depan', { certificateIssuedAt: '2999-01-01' }], ['kedaluwarsa sebelum terbit', { certificateIssuedAt: '2025-01-01', certificateExpiresAt: '2024-01-01' }], ['flag ambigu', { hasCertificate: 'yes' }],
  ])('menolak %s sebelum menyimpan produk', async (label, overrides) => {
    expect((await submit(overrides)).status).toBe(400); expect(db.product.create).not.toHaveBeenCalled();
  });
  it('menolak dokumen hilang, signature palsu, MIME salah dan ukuran melebihi batas', async () => {
    expect((await submit({}, null)).status).toBe(400);
    expect((await submit({}, Buffer.from('not a PDF'))).status).toBe(400);
    expect((await submit({}, pdf, 'text/plain')).status).toBe(400);
    expect((await submit({}, Buffer.alloc(5 * 1024 * 1024 + 1))).status).toBe(413);
    expect(db.product.create).not.toHaveBeenCalled();
  });
  it.each([{}, { status: 'pending', revision: 3 }, { status: 'reviewed', revision: 0 }, { status: 'reviewed', revision: '3' }, { status: 'needs_revision', revision: 3, reviewNotes: '  ' }, { status: 'reviewed', revision: 3, reviewNotes: 'x'.repeat(2001) }])('menolak payload review tidak sah %#', async (body) => {
    expect((await review(body)).status).toBe(400); expect(db.productCertification.update).not.toHaveBeenCalled();
  });
  it('menolak versi basi tanpa mengubah sertifikat/produk', async () => {
    const res = await review({ status: 'reviewed', revision: 2 });
    expect(res.status).toBe(409); expect(res.body.message).toContain('Dokumen telah berubah');
    expect(db.productCertification.update).not.toHaveBeenCalled(); expect(db.product.update).not.toHaveBeenCalled();
  });
  it('menolak persetujuan kedaluwarsa tetapi mengizinkan permintaan perbaikan', async () => {
    current.certification.expiresAt = '2000-01-01';
    expect((await review()).status).toBe(400);
    expect((await review({ status: 'needs_revision', revision: 3, reviewNotes: 'Perbarui masa berlaku' })).status).toBe(200);
  });
  it('menangani produk/dokumen yang tidak ditemukan', async () => {
    current = null; expect((await review()).status).toBe(404);
    expect((await auth(request(app).get(certPath))).status).toBe(404);
    current = { productId: 'product-test', supplierId: 'supplier-test', certification: null };
    expect((await review()).status).toBe(400);
    expect((await auth(request(app).get(`${certPath}/document`))).status).toBe(404);
  });
  it.each(['CUSTOMER', 'PETANI'])('peran %s tidak dapat review/membaca dokumen admin', async (role) => {
    db.user.findUnique.mockResolvedValue(testUser(role));
    expect((await review()).status).toBe(403); expect((await auth(request(app).get(`${certPath}/document`))).status).toBe(403);
    expect(db.productCertification.update).not.toHaveBeenCalled();
  });
  it('token hilang dan supplier lain tidak dapat mengakses dokumen', async () => {
    expect((await request(app).get(`${certPath}/document`)).status).toBe(401);
    db.user.findUnique.mockResolvedValue(testUser('PETANI', 'other-user'));
    expect((await auth(request(app).get(`${supplyPath}/product-test/certification/document`))).status).toBe(403);
    expect(db.productCertification.findUnique).not.toHaveBeenCalled();
  });
  it('supplier belum verified tidak dapat mengirim dokumen', async () => {
    db.supplier.findUnique.mockResolvedValue({ userId: 'user-test', verificationStatus: 'pending' });
    expect((await submit()).status).toBe(403); expect(db.product.create).not.toHaveBeenCalled();
  });
  it('kegagalan transaksi tidak dilaporkan sebagai review sukses', async () => {
    db.$transaction.mockRejectedValue(new Error('database unavailable'));
    expect((await review()).status).toBe(500); expect(db.productCertification.update).not.toHaveBeenCalled();
  });
});
