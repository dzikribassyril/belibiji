// Red regression tests. These assert the desired contract and intentionally
// remain failing while the application bugs exist. No .fails/.skip masking.
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, pdf, testApp, testUser } from '../new-features/support/http.js';
const db = vi.hoisted(() => ({ user: { findUnique: vi.fn() }, educationArticle: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() }, product: { findMany: vi.fn(), create: vi.fn() }, supplier: { findUnique: vi.fn() }, seedVariety: { findUnique: vi.fn() }, warehouse: { findUnique: vi.fn() }, conservationCampaign: { findUnique: vi.fn() }, donation: { create: vi.fn(), update: vi.fn() } }));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/config/supabase.js', () => ({ default: {} }));
vi.mock('../../src/config/snap.js', () => ({ default: { createTransaction: async () => ({ token: 'sandbox', redirect_url: 'https://sandbox.example.test' }) } }));
vi.mock('../../src/services/aiRecommendationService.js', () => ({ scoreAgronomicCandidates: async () => ({ scores: [] }) }));
import education from '../../src/routes/education.routes.js';
import recommendations from '../../src/routes/recommendation.routes.js';
import campaign from '../../src/routes/campaign.routes.js';
import supply from '../../src/routes/supply.routes.js';
const app = testApp({ education, recommendations, campaign, supply });
const article = { articleId: 'a1', title: 'Benih', slug: 'benih', categoryId: 'c1', summary: 'Ringkasan', content: 'Isi', tags: [], keyPoints: [] };
const auth = (req) => req.set('Authorization', bearer());
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('JWT_SECRET', 'new-features-test-only'); vi.spyOn(console, 'log').mockImplementation(() => {});
  db.user.findUnique.mockResolvedValue(testUser()); db.educationArticle.findFirst.mockResolvedValue(article);
  db.educationArticle.create.mockImplementation(async ({ data }) => ({ ...article, ...data }));
  db.educationArticle.update.mockImplementation(async ({ data }) => ({ ...article, ...data }));
  db.product.findMany.mockResolvedValue([]);
  db.supplier.findUnique.mockResolvedValue({ userId: 'user-test', verificationStatus: 'verified' });
  db.seedVariety.findUnique.mockResolvedValue({ varietyId: 'v1' }); db.warehouse.findUnique.mockResolvedValue({ warehouseId: 'w1' });
  db.product.create.mockResolvedValue({ productId: 'p1' });
  db.conservationCampaign.findUnique.mockResolvedValue({ campaignId: 'c1', title: 'Kampanye', status: 'active' });
  db.donation.create.mockResolvedValue({ donationId: 'd1' }); db.donation.update.mockResolvedValue({ donationId: 'd1' });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });
describe('Regresi terbuka — bukan tes yang diharapkan hijau sebelum bug diperbaiki', () => {
  it('BUG-EDU-01 judul whitespace harus ditolak 400', async () => {
    const res = await auth(request(app).post('/api/v1/education/admin/articles')).send({ ...article, title: '   ' });
    expect(res.status).toBe(400); expect(db.educationArticle.create).not.toHaveBeenCalled();
  });
  it('BUG-EDU-02 PATCH judul kosong tidak boleh mengosongkan data wajib', async () => {
    const res = await auth(request(app).patch('/api/v1/education/admin/articles/a1')).send({ title: '' });
    expect(res.status).toBe(400); expect(db.educationArticle.update).not.toHaveBeenCalled();
  });
  it('BUG-EDU-03 steps bukan array harus 400 bukan internal server error', async () => {
    expect((await auth(request(app).post('/api/v1/education/admin/articles')).send({ ...article, steps: 'not-an-array' })).status).toBe(400);
  });
  it('BUG-EDU-04 PATCH steps harus diteruskan untuk persistensi', async () => {
    const res = await auth(request(app).patch('/api/v1/education/admin/articles/a1')).send({ steps: [{ title: 'Langkah baru', description: 'Semai' }] });
    expect(res.status).toBe(200);
    expect(db.educationArticle.update.mock.calls[0][0].data).toHaveProperty('steps');
  });
  it('BUG-EDU-05 query q berulang harus ditolak 400 bukan crash', async () => {
    expect((await request(app).get('/api/v1/education/articles?q=a&q=b')).status).toBe(400);
  });
  it.each([null, false, ''])('BUG-AI-01 input %j bukan angka agronomis yang sah', async (temperature) => {
    const res = await request(app).post('/api/v1/recommendations/agronomic').send({ temperature, rainfall: 180, altitude: 100, soilPh: 6.5 });
    expect(res.status).toBe(400); expect(db.product.findMany).not.toHaveBeenCalled();
  });
  it('BUG-DON-01 pecahan di bawah Rp1 tidak boleh membuat transaksi nominal nol', async () => {
    const res = await auth(request(app).post('/api/v1/campaign/donations')).send({ campaignId: 'c1', amount: 0.49 });
    expect(res.status).toBe(400); expect(db.donation.create).not.toHaveBeenCalled();
  });
  it('BUG-CERT-01 batas dokumen maksimum 5 MB harus inklusif', async () => {
    const bytes = Buffer.alloc(5 * 1024 * 1024); pdf.copy(bytes);
    const res = await auth(request(app).post('/api/v1/supply/suppliers/s1/products')).field({ varietyId: 'v1', warehouseId: 'w1', productName: 'Cabai', category: 'vegetable', price: '1000', quantity: '1', hasCertificate: 'true', certificateNumber: 'TEST', certificateIssuer: 'BPSB', certificateSeedClass: 'BR' }).attach('certificateFile', bytes, { filename: 'sertifikat.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(201);
  });
});
