import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const created = {
  customerUserId: null,
  adminUserId: null,
  varietyId: null,
  campaignId: null,
};

let testTag;
let app;
let prisma;
let newCampaignId;
const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Campaign API', () => {
  let customerToken;
  let adminToken;

  beforeAll(async () => {
    testTag = `test-${Date.now()}`;
    
    const appModule = await import('../src/app.js');
    const prismaModule = await import('../src/config/db.js');
    app = appModule.default;
    prisma = prismaModule.default;

    const customer = await prisma.user.create({
      data: {
        name: `Customer ${testTag}`,
        email: `customer-${testTag}@example.com`,
        password: 'hashed-password',
        role: 'CUSTOMER',
      },
    });

    const admin = await prisma.user.create({
      data: {
        name: `Admin ${testTag}`,
        email: `admin-${testTag}@example.com`,
        password: 'hashed-password',
        role: 'ADMIN',
      },
    });

    const variety = await prisma.seedVariety.create({
      data: {
        name: `Variety ${testTag}`,
        plantType: 'endangered',
      },
    });

    created.customerUserId = customer.userId;
    created.adminUserId = admin.userId;
    created.varietyId = variety.varietyId;

    customerToken = buildToken({ userId: customer.userId, email: customer.email });
    adminToken = buildToken({ userId: admin.userId, email: admin.email });
  });

  afterAll(async () => {
    if (created.varietyId) {
      await prisma.conservationCampaign.deleteMany({ 
        where: { varietyId: created.varietyId } 
      });

      await prisma.seedVariety.deleteMany({ 
        where: { varietyId: created.varietyId } 
      });
    }

    if (created.customerUserId) {
      await prisma.user.deleteMany({ where: { userId: created.customerUserId } });
    }
    if (created.adminUserId) {
      await prisma.user.deleteMany({ where: { userId: created.adminUserId } });
    }
    
    await prisma.$disconnect();
  });

  describe('Negative Scenarios (Validasi & Keamanan)', () => {
    it('harus menolak pembuatan campaign jika tidak ada token otorisasi', async () => {
      const res = await request(app).post('/api/v1/campaign/conservations').send({});
      expect(res.status).toBe(401);
    });

    it('harus memblokir Customer dari membuat campaign (Role Admin Only)', async () => {
      const res = await request(app)
        .post('/api/v1/campaign/conservations')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          varietyId: created.varietyId,
          title: `Campaign ${testTag}`,
          targetAmount: 5000000,
        });
      expect(res.status).toBe(403);
    });

    it('harus menolak request jika data wajib (varietyId) tidak dikirim dari form', async () => {
      const res = await request(app)
        .post('/api/v1/campaign/conservations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: `Campaign Invalid ${testTag}`,
          targetAmount: 5000000,
        });
      expect(res.status).toBe(400);
    });

    it('harus menolak pembuatan jika tanggal selesai (endDate) diatur lebih awal daripada tanggal mulai (startDate)', async () => {
      const res = await request(app)
        .post('/api/v1/campaign/conservations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          varietyId: created.varietyId,
          title: `Campaign Waktu Mundur`,
          targetAmount: 5000000,
          startDate: '2026-12-31T00:00:00.000Z',
          endDate: '2026-01-01T00:00:00.000Z', 
        });
      expect(res.status).toBe(400); 
    });
  });

  describe('Happy Path (Alur Sukses Utama)', () => {
    it('harus berhasil mengambil daftar seluruh campaign yang tersedia untuk publik', async () => {
      const res = await request(app).get('/api/v1/campaign/conservations');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus berhasil membuat campaign konservasi baru menggunakan token Admin', async () => {
      const res = await request(app)
        .post('/api/v1/campaign/conservations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          varietyId: created.varietyId,
          title: `Campaign ${testTag}`,
          description: 'Test conservation campaign for endangered species',
          targetAmount: 5000000,
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'active',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe(`Campaign ${testTag}`);
      
      newCampaignId = res.body.data.campaignId;
      created.campaignId = newCampaignId;
    });

    it('harus berhasil mengambil detail spesifik campaign berdasarkan ID yang valid', async () => {
      const res = await request(app).get(`/api/v1/campaign/conservations/${newCampaignId}`);
      expect(res.status).toBe(200);
      expect(res.body.data.campaignId).toBe(newCampaignId);
    });

    it('harus mengizinkan Admin untuk memperbarui (Update) nominal target dan judul campaign', async () => {
      const res = await request(app)
        .patch(`/api/v1/campaign/conservations/${newCampaignId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: `Campaign ${testTag} Updated`,
          targetAmount: 7500000,
          status: 'active',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toContain('Updated');
    });

    it('harus mengizinkan Admin untuk menghapus campaign tersebut secara permanen', async () => {
      const res = await request(app)
        .delete(`/api/v1/campaign/conservations/${newCampaignId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('Edge Cases & Boundary Validation', () => {
    it('harus memastikan sistem menolak pembuatan campaign dengan target donasi negatif (Rp -1000)', async () => {
      const res = await request(app)
        .post('/api/v1/campaign/conservations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          varietyId: created.varietyId,
          title: `Campaign Negatif ${testTag}`,
          targetAmount: -1000,
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
        
      expect(res.status).toBe(400);
    });
    
  });
});