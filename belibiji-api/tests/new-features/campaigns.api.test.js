import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, testApp, testUser } from './support/http.js';
const db = vi.hoisted(() => ({ user: { findUnique: vi.fn() }, conservationCampaign: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() }, campaignUpdate: { create: vi.fn() }, donation: { create: vi.fn(), update: vi.fn() } }));
const snap = vi.hoisted(() => ({ createTransaction: vi.fn() }));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/config/supabase.js', () => ({ default: {} }));
vi.mock('../../src/config/snap.js', () => ({ default: snap }));
import router from '../../src/routes/campaign.routes.js';
const app = testApp({ campaign: router });
const base = '/api/v1/campaign';
const campaign = { campaignId: 'campaign-test', title: 'Pemulihan Lahan Uji', status: 'active', targetAmount: 1000000, collectedAmount: 0, image_url: null };
const auth = (req) => req.set('Authorization', bearer());
const donate = (body = { campaignId: campaign.campaignId, amount: 10000 }) => auth(request(app).post(`${base}/donations`)).send(body);
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('JWT_SECRET', 'new-features-test-only'); vi.spyOn(console, 'log').mockImplementation(() => {});
  db.user.findUnique.mockResolvedValue(testUser()); db.conservationCampaign.findUnique.mockResolvedValue({ ...campaign });
  db.conservationCampaign.findMany.mockResolvedValue([campaign]);
  db.conservationCampaign.create.mockImplementation(async ({ data }) => ({ ...campaign, ...data }));
  db.conservationCampaign.update.mockImplementation(async ({ data }) => ({ ...campaign, ...data }));
  db.campaignUpdate.create.mockImplementation(async ({ data }) => ({ updateId: 'update-test', ...data }));
  db.donation.create.mockImplementation(async ({ data }) => ({ donationId: 'donation-test', ...data }));
  db.donation.update.mockImplementation(async ({ data }) => ({ donationId: 'donation-test', ...data }));
  snap.createTransaction.mockResolvedValue({ token: 'sandbox-token', redirect_url: 'https://sandbox.example.test' });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });
describe('Kampanye dan donasi — best scenario', () => {
  it('publik hanya meminta kampanye aktif dan membaca pembaruan kegiatan', async () => {
    expect((await request(app).get(`${base}/conservations`)).status).toBe(200);
    expect(db.conservationCampaign.findMany.mock.calls[0][0].where).toEqual({ status: 'active' });
    await request(app).get(`${base}/conservations/campaign-test`);
    expect(db.conservationCampaign.findUnique.mock.lastCall[0].include.updates.orderBy).toEqual({ publishedAt: 'desc' });
  });
  it('admin menyimpan summary dan activityFocus untuk tema stakeholder', async () => {
    const res = await auth(request(app).post(`${base}/conservations`)).send({ varietyId: 'variety-test', title: campaign.title, description: 'Pemulihan sawah', summary: 'Pascabanjir', activityFocus: 'Restorasi lahan', targetAmount: 1000000, startDate: '2026-01-01', endDate: '2026-12-31' });
    expect(res.status).toBe(201); expect(res.body.data).toMatchObject({ summary: 'Pascabanjir', activityFocus: 'Restorasi lahan' });
  });
  it('admin membuat pembaruan dengan judul/isi yang dibersihkan', async () => {
    const res = await auth(request(app).post(`${base}/admin/conservations/campaign-test/updates`)).send({ title: ' Kegiatan awal ', content: ' Pendataan lahan ' });
    expect(res.status).toBe(201); expect(res.body.data).toMatchObject({ title: 'Kegiatan awal', content: 'Pendataan lahan' });
  });
  it.each([1, 1000000000])('menerima batas donasi Rp%s tanpa menambah dana sebelum paid', async (amount) => {
    const res = await donate({ campaignId: campaign.campaignId, amount, message: 'A'.repeat(500) });
    expect(res.status).toBe(201); expect(res.body.payment.token).toBe('sandbox-token');
    expect(db.donation.create.mock.calls[0][0].data).toMatchObject({ amount, paymentStatus: 'pending', message: 'A'.repeat(500) });
    expect(db.conservationCampaign.update).not.toHaveBeenCalled();
    expect(snap.createTransaction.mock.calls[0][0].transaction_details).toEqual({ order_id: 'DONATION-donation-test', gross_amount: amount });
  });
  it.each([
    { scenario: 'judul pendek', title: campaign.title, expectedName: `D - ${campaign.title}` },
    { scenario: 'judul panjang', title: 'A'.repeat(60), expectedName: `D - ${'A'.repeat(46)}` },
    { scenario: 'emoji di batas', title: `${'A'.repeat(45)}🌱`, expectedName: `D - ${'A'.repeat(45)}` },
  ])('membatasi panjang nama item Midtrans ($scenario)', async ({ title, expectedName }) => {
    db.conservationCampaign.findUnique.mockResolvedValueOnce({ ...campaign, title });

    const res = await donate();

    expect(res.status).toBe(201);
    expect(snap.createTransaction).toHaveBeenCalledOnce();
    const [payload] = snap.createTransaction.mock.lastCall;
    expect(payload.item_details[0].name).toBe(expectedName);
  });
});
describe('Kampanye dan donasi — edge/worst scenario', () => {
  it.each([0, -1, 'abc', null, 1000000001])('menolak nominal donasi %j', async (amount) => {
    expect((await donate({ campaignId: campaign.campaignId, amount })).status).toBe(400);
    expect(db.donation.create).not.toHaveBeenCalled(); expect(snap.createTransaction).not.toHaveBeenCalled();
  });
  it.each(['x'.repeat(501), 42, {}])('menolak pesan tidak sah %#', async (message) => {
    expect((await donate({ campaignId: campaign.campaignId, amount: 1000, message })).status).toBe(400);
  });
  it('menolak tamu, campaign hilang dan campaign yang berakhir', async () => {
    expect((await request(app).post(`${base}/donations`).send({ amount: 1000, campaignId: 'campaign-test' })).status).toBe(401);
    db.conservationCampaign.findUnique.mockResolvedValueOnce(null); expect((await donate()).status).toBe(404);
    db.conservationCampaign.findUnique.mockResolvedValueOnce({ ...campaign, status: 'completed' }); expect((await donate()).status).toBe(409);
    expect(db.donation.create).not.toHaveBeenCalled();
  });
  it('menyembunyikan detail kampanye nonaktif dari publik', async () => {
    db.conservationCampaign.findUnique.mockResolvedValue({ ...campaign, status: 'completed' });
    expect((await request(app).get(`${base}/conservations/campaign-test`)).status).toBe(404);
  });
  it('melarang collectedAmount manual meskipun dilakukan admin', async () => {
    const res = await auth(request(app).patch(`${base}/conservations/campaign-test`)).send({ collectedAmount: 999999 });
    expect(res.status).toBe(400); expect(db.conservationCampaign.update).not.toHaveBeenCalled();
  });
  it.each([{ title: '', content: 'isi' }, { title: 'x'.repeat(201), content: 'isi' }, { title: 'judul', content: ' ' }, { title: 'judul', content: 'x'.repeat(5001) }])('menolak pembaruan kegiatan tidak sah %#', async (body) => {
    expect((await auth(request(app).post(`${base}/admin/conservations/campaign-test/updates`)).send(body)).status).toBe(400);
    expect(db.campaignUpdate.create).not.toHaveBeenCalled();
  });
  it('menerima batas judul 200/isi 5000 dan menolak akses customer', async () => {
    expect((await auth(request(app).post(`${base}/admin/conservations/campaign-test/updates`)).send({ title: 'x'.repeat(200), content: 'x'.repeat(5000) })).status).toBe(201);
    db.user.findUnique.mockResolvedValue(testUser('CUSTOMER'));
    expect((await auth(request(app).post(`${base}/admin/conservations/campaign-test/updates`)).send({ title: 'judul', content: 'isi' })).status).toBe(403);
  });
  it('kegagalan gateway tidak mengklaim donasi sukses atau menambah total', async () => {
    snap.createTransaction.mockRejectedValue(new Error('sandbox unavailable'));
    expect((await donate()).status).toBe(500); expect(db.conservationCampaign.update).not.toHaveBeenCalled();
    expect(db.donation.update).not.toHaveBeenCalled();
  });
});
