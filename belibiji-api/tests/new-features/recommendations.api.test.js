import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { testApp } from './support/http.js';
const db = vi.hoisted(() => ({ product: { findMany: vi.fn() } }));
const ai = vi.hoisted(() => ({ score: vi.fn() }));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/services/aiRecommendationService.js', () => ({ scoreAgronomicCandidates: ai.score }));
import router from '../../src/routes/recommendation.routes.js';
const app = testApp({ recommendations: router });
const url = '/api/v1/recommendations/agronomic';
const input = { temperature: 26, rainfall: 180, altitude: 100, soilPh: 6.5 };
const candidate = (id) => ({ productId: id, productName: 'Benih Cabai ' + id, category: 'vegetable', price: '15000', imageUrl: null, variety: { varietyId: 'v1', name: 'Cabai', plantType: 'Cabai' }, certification: { number: 'BPSB-01', seedClass: 'BR', status: 'reviewed' } });
beforeEach(() => {
  vi.resetAllMocks(); db.product.findMany.mockResolvedValue([candidate('a'), candidate('b')]);
  ai.score.mockResolvedValue({ scores: [{ productId: 'a', score: 61.2 }, { productId: 'b', score: 93.7 }], model: 'ecocrop-synthetic-v1' });
});
afterEach(() => vi.restoreAllMocks());
describe('AI rekomendasi agronomis — best scenario', () => {
  it('memeringkat skor RF menurun dan menjaga metadata sertifikasi', async () => {
    const res = await request(app).post(url).send(input);
    expect(res.status).toBe(200); expect(res.body.model).toBe('ecocrop-synthetic-v1');
    expect(res.body.data.map((p) => [p.productId, p.score])).toEqual([['b', 94], ['a', 61]]);
    expect(res.body.data[0]).toMatchObject({ price: 15000, certification: { seedClass: 'BR' } });
    expect(ai.score.mock.calls[0][0]).toEqual(input);
    expect(ai.score.mock.calls[0][1][0]).toMatchObject({ productId: 'a', profile: { temp: expect.any(Array), ph: expect.any(Array) } });
  });
  it('membatasi kandidat siap jual/berstok dan kategori yang diminta', async () => {
    await request(app).post(url).send({ ...input, category: 'vegetable' });
    expect(db.product.findMany.mock.calls[0][0]).toMatchObject({ where: { status: 'ready', quantity: { gt: 0 }, category: 'vegetable' }, take: 100 });
  });
  it('membatasi keluaran maksimum 12 produk', async () => {
    db.product.findMany.mockResolvedValue(Array.from({ length: 20 }, (_, i) => candidate(String(i))));
    ai.score.mockResolvedValue({ scores: Array.from({ length: 20 }, (_, i) => ({ productId: String(i), score: i * 5 })) });
    const res = await request(app).post(url).send(input);
    expect(res.body.data).toHaveLength(12); expect(res.body.data[0].productId).toBe('19');
  });
});
describe('AI rekomendasi agronomis — edge dan worst scenario', () => {
  it.each([[-10, 0, 0, 0], [60, 5000, 9000, 14]])('menerima batas inklusif %j', async (temperature, rainfall, altitude, soilPh) => {
    expect((await request(app).post(url).send({ temperature, rainfall, altitude, soilPh })).status).toBe(200);
  });
  it.each([
    { temperature: -10.1 }, { temperature: 60.1 }, { rainfall: -1 }, { rainfall: 5001 }, { altitude: -1 }, { altitude: 9001 }, { soilPh: -0.1 }, { soilPh: 14.1 }, { temperature: 'not-number' }, { category: 'seafood' },
  ])('menolak input di luar kontrak %#', async (overrides) => {
    expect((await request(app).post(url).send({ ...input, ...overrides })).status).toBe(400);
    expect(db.product.findMany).not.toHaveBeenCalled(); expect(ai.score).not.toHaveBeenCalled();
  });
  it.each(Object.keys(input))('menolak parameter %s yang tidak dikirim', async (key) => {
    const body = { ...input }; delete body[key];
    expect((await request(app).post(url).send(body)).status).toBe(400);
  });
  it('mengembalikan daftar kosong bila tidak ada kandidat', async () => {
    db.product.findMany.mockResolvedValue([]); ai.score.mockResolvedValue({ scores: [], model: 'ecocrop-synthetic-v1' });
    const res = await request(app).post(url).send(input); expect(res.status).toBe(200); expect(res.body.data).toEqual([]);
  });
  it.each(['timeout', 'invalid JSON response'])('menggunakan fallback ketika layanan AI gagal: %s', async (message) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {}); ai.score.mockRejectedValue(new Error(message));
    const res = await request(app).post(url).send(input);
    expect(res.status).toBe(200); expect(res.body.model).toBe('rules-fallback'); expect(res.body.data).toHaveLength(2);
    for (const item of res.body.data) { expect(Number.isFinite(item.score)).toBe(true); expect(item.score).toBeGreaterThanOrEqual(0); expect(item.score).toBeLessThanOrEqual(100); }
  });
  it('produk yang tidak mendapat skor model tetap diberi skor fallback', async () => {
    ai.score.mockResolvedValue({ scores: [{ productId: 'a', score: 80 }] });
    const res = await request(app).post(url).send(input);
    expect(res.body.data).toHaveLength(2); expect(res.body.data.every((p) => Number.isFinite(p.score))).toBe(true);
  });
  it('kegagalan database tidak disamarkan sebagai keberhasilan AI', async () => {
    db.product.findMany.mockRejectedValue(new Error('database unavailable'));
    expect((await request(app).post(url).send(input)).status).toBe(500); expect(ai.score).not.toHaveBeenCalled();
  });
});
