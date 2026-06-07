import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const created = {
  customerUserId: null,
  adminUserId: null,
  supplierId: null,
  varietyId: null,
  warehouseId: null,
  productId: null,
};

let testTag;
let app;
let prisma;
let newSupplierId; 
let newProductId;

const debugStep = (step, status, note) => {
  console.info(`[SUPPLY][${step}] ${status} ${note}`);
};

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Supply API', () => {
  let customerToken;
  let adminToken;

  beforeAll(async () => {
    testTag = `test-${Date.now()}`;
    debugStep('SETUP', '🚀', 'Initializing test suite');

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
        plantType: 'vegetable',
      },
    });

    const warehouse = await prisma.warehouse.create({
      data: {
        name: `Warehouse ${testTag}`,
        location: 'Bandung',
      },
    });

    created.customerUserId = customer.userId;
    created.adminUserId = admin.userId;
    created.varietyId = variety.varietyId;
    created.warehouseId = warehouse.warehouseId;

    customerToken = buildToken({ userId: customer.userId, email: customer.email });
    adminToken = buildToken({ userId: admin.userId, email: admin.email });
    
    debugStep('SETUP', '✅', 'Test data created successfully');
  });

  afterAll(async () => {
    debugStep('CLEANUP', '🧹', 'Starting cleanup');
    
    if (created.supplierId) {
      await prisma.product.deleteMany({ where: { supplierId: created.supplierId } });
      await prisma.supplier.deleteMany({ where: { supplierId: created.supplierId } });
    }
    
    if (created.warehouseId) await prisma.warehouse.deleteMany({ where: { warehouseId: created.warehouseId } });
    if (created.varietyId) await prisma.seedVariety.deleteMany({ where: { varietyId: created.varietyId } });
    if (created.customerUserId) await prisma.user.deleteMany({ where: { userId: created.customerUserId } });
    if (created.adminUserId) await prisma.user.deleteMany({ where: { userId: created.adminUserId } });
    await prisma.$disconnect();
    debugStep('CLEANUP', '✅', 'Cleanup completed');
  });

  describe('POST /api/v1/supply/suppliers/apply', () => {
    it('harus menolak pendaftaran supplier jika tidak ada token otorisasi', async () => {
      const res = await request(app).post('/api/v1/supply/suppliers/apply').send({});
      expect(res.status).toBe(401);
    });

    it('harus menolak pendaftaran jika field wajib (farmName) kosong', async () => {
      const res = await request(app)
        .post('/api/v1/supply/suppliers/apply')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ farmLocation: 'Bandung' });
      expect(res.status).toBe(400);
    });

    it('harus berhasil mendaftarkan pengguna menjadi supplier baru dengan status pending', async () => {
      const res = await request(app)
        .post('/api/v1/supply/suppliers/apply')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ farmName: `Farm ${testTag}`, farmLocation: 'Bandung' });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('supplierId');
      
      newSupplierId = res.body.data.supplierId;
      created.supplierId = newSupplierId; 
    });
  });

  describe('Pre-verification Restrictions', () => {
    it('harus memblokir supplier yang statusnya belum verified untuk membuat produk', async () => {
      const res = await request(app)
        .post(`/api/v1/supply/suppliers/${newSupplierId}/products`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: `Product Blokir ${testTag}`,
          category: 'vegetable',
          price: 15000,
          quantity: 5,
        });

      expect([400, 403]).toContain(res.status); 
    });
  });

  describe('Admin Supplier Management', () => {
    it('harus memblokir Customer biasa dari melihat daftar semua pengajuan supplier', async () => {
      const res = await request(app)
        .get('/api/v1/supply/admin/suppliers')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(403);
    });

    it('harus mengizinkan Admin untuk melihat daftar pengajuan supplier (termasuk yang pending)', async () => {
      const res = await request(app)
        .get('/api/v1/supply/admin/suppliers')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus memblokir Customer dari mencoba memverifikasi dirinya sendiri', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/admin/suppliers/${newSupplierId}/verify`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ verificationStatus: 'verified' });
      expect(res.status).toBe(403);
    });

    it('harus mengizinkan Admin untuk menyetujui (verify) status supplier', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/admin/suppliers/${newSupplierId}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ verificationStatus: 'verified' });

      expect(res.status).toBe(200);
      expect(res.body.data.verificationStatus).toBe('verified');
    });

    it('harus mengembalikan 404 jika Admin mencoba memverifikasi supplier ID yang salah', async () => {
      const res = await request(app)
        .patch('/api/v1/supply/admin/suppliers/00000000-0000-0000-0000-000000000000/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ verificationStatus: 'verified' });
      expect(res.status).toBe(404);
    });
  });

  describe('Supplier Product Management - Create', () => {
    it('harus menolak pembuatan produk jika harga kurang dari atau sama dengan nol', async () => {
      const res = await request(app)
        .post(`/api/v1/supply/suppliers/${newSupplierId}/products`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: 'Produk Gagal',
          category: 'vegetable',
          price: -1000, 
          quantity: 10,
        });
      expect(res.status).toBe(400);
    });

    it('harus berhasil membuat produk baru setelah supplier diverifikasi', async () => {
      const res = await request(app)
        .post(`/api/v1/supply/suppliers/${newSupplierId}/products`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: `Product Supplier ${testTag}`,
          category: 'vegetable',
          price: 15000,
          quantity: 5,
          description: 'First supply product',
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('productId');
      
      newProductId = res.body.data.productId;
      created.productId = newProductId;
    });
  });

  describe('Supplier Product Management - Read & Update', () => {
    it('harus berhasil mengambil daftar produk khusus milik supplier tersebut', async () => {
      const res = await request(app)
        .get(`/api/v1/supply/suppliers/${newSupplierId}/products`)
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('harus menolak pembaruan data produk dengan kuantitas negatif', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ quantity: -10 });
      expect(res.status).toBe(400);
    });

    it('harus berhasil memperbarui harga dan kuantitas produk milik supplier', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ quantity: 7, price: 18000 });

      expect(res.status).toBe(200);
      expect(res.body.data.quantity).toBe(7);
      expect(parseFloat(res.body.data.price)).toBe(18000);
    });

    it('harus menolak upload gambar tanpa otorisasi token (401)', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}/image`)
        .send({ imageUrl: `https://cdn.example.com/${testTag}.jpg` });
      expect(res.status).toBe(401);
    });

    it('harus berhasil memperbarui gambar produk (Mock Supabase/Cloudinary URL)', async () => {
      const res = await request(app)
        .patch(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}/image`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ imageUrl: `https://cdn.example.com/${testTag}.jpg` });

      expect(res.status).toBe(200);
      expect(res.body.data.imageUrl).toContain(testTag);
    });
  });

  describe('Supplier Product Management - Delete', () => {
    it('harus mengembalikan 404 saat mencoba menghapus ID produk yang tidak valid/salah', async () => {
      const res = await request(app)
        .delete(`/api/v1/supply/suppliers/${newSupplierId}/products/00000000-0000-0000-0000-000000000000`)
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(404);
    });

    it('harus berhasil menghapus produk milik sendiri', async () => {
      const res = await request(app)
        .delete(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}`)
        .set('Authorization', `Bearer ${customerToken}`);
      
      expect(res.status).toBe(200);
      created.productId = null; 
    });

    it('harus mengembalikan 404 ketika mencoba menghapus produk yang baru saja terhapus', async () => {
      const res = await request(app)
        .delete(`/api/v1/supply/suppliers/${newSupplierId}/products/${newProductId}`)
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(404);
    });
  });
});