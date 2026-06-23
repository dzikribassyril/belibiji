import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const created = {
  customerUserId: null,
  adminUserId: null,
  supplierUserId: null,
  varietyId: null,
  warehouseId: null,
  supplierId: null,
  productId: null,
  secondProductId: null,
};

let testTag;
let app;
let prisma;

const debugStep = (step, status, note) => {
  console.info(`[PRODUCT][${step}] ${status} ${note}`);
};

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Product API', () => {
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

    const supplierUser = await prisma.user.create({
      data: {
        name: `Supplier ${testTag}`,
        email: `supplier-${testTag}@example.com`,
        password: 'hashed-password',
        role: 'PETANI',
      },
    });

    const supplier = await prisma.supplier.create({
      data: {
        userId: supplierUser.userId,
        farmName: `Farm ${testTag}`,
        farmLocation: 'Bandung',
        verificationStatus: 'verified',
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
    created.supplierUserId = supplierUser.userId;
    created.supplierId = supplier.supplierId;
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
    if (created.warehouseId) {
      await prisma.warehouse.deleteMany({ where: { warehouseId: created.warehouseId } });
    }
    if (created.varietyId) {
      await prisma.seedVariety.deleteMany({ where: { varietyId: created.varietyId } });
    }
    if (created.customerUserId) {
      await prisma.user.deleteMany({ where: { userId: created.customerUserId } });
    }
    if (created.adminUserId) {
      await prisma.user.deleteMany({ where: { userId: created.adminUserId } });
    }
    if (created.supplierUserId) {
      await prisma.user.deleteMany({ where: { userId: created.supplierUserId } });
    }

    await prisma.$disconnect();
    debugStep('CLEANUP', '✅', 'Cleanup completed');
  });

  describe('GET /api/v1/product', () => {
    it('harus berhasil mengambil semua data produk', async () => {
      const res = await request(app).get('/api/v1/product').expect(200);
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus memfilter produk berdasarkan kategori', async () => {
      const res = await request(app).get('/api/v1/product').query({ category: 'vegetable' }).expect(200);
      if (res.body.data.length > 0) {
        res.body.data.forEach((product) => {
          expect(product.category).toBe('vegetable');
        });
      }
    });

    it('harus mencari produk berdasarkan nama', async () => {
      const res = await request(app).get('/api/v1/product').query({ search: 'Tomat' }).expect(200);
      expect(res.body).toHaveProperty('data');
    });

    it('harus mengembalikan array kosong jika kata kunci pencarian tidak ditemukan', async () => {
      const res = await request(app).get('/api/v1/product').query({ search: 'PastiTidakAda12345' }).expect(200);
      expect(res.body.data.length).toBe(0);
    });

    it('harus melakukan paginasi produk dengan benar menggunakan page dan limit', async () => {
      const res = await request(app).get('/api/v1/product').query({ page: 1, limit: 5 }).expect(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus mengurutkan produk berdasarkan harga termurah (ascending)', async () => {
      const res = await request(app).get('/api/v1/product').query({ sortBy: 'price', order: 'asc' }).expect(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus memfilter produk berdasarkan status spesifik (misal: requested)', async () => {
      const res = await request(app).get('/api/v1/product').query({ status: 'requested' }).expect(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/v1/product', () => {
    it('harus berhasil membuat produk baru menggunakan token Admin', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: `Tomat Segar ${testTag}`,
          category: 'vegetable',
          price: 15000,
          quantity: 50,
          imageUrl: 'https://cdn.example.com/tomat.jpg',
          description: 'Fresh tomato from local farm',
        })
        .expect(201);

      expect(res.body.message).toBe('product created successfully');
      created.productId = res.body.data.productId;
    });

    it('harus memblokir pembuatan produk jika tidak memiliki role Admin', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: 'Tomat Segar', category: 'vegetable', price: 15000, quantity: 50 })
        .expect(403);
    });

    it('harus menolak pembuatan produk jika tidak ada token otorisasi', async () => {
      await request(app)
        .post('/api/v1/product')
        .send({ supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: 'Tomat Segar', category: 'vegetable', price: 15000, quantity: 50 })
        .expect(401);
    });

    it('harus menolak request jika data varietyId tidak dikirim', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ supplierId: created.supplierId, warehouseId: created.warehouseId, productName: 'Tomat', category: 'vegetable', price: 10000, quantity: 10 })
        .expect(400);
    });

    it('harus menolak request jika data warehouseId tidak dikirim', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ supplierId: created.supplierId, varietyId: created.varietyId, productName: 'Tomat', category: 'vegetable', price: 10000, quantity: 10 })
        .expect(400);
    });

    it('harus menolak pembuatan produk dengan harga kurang dari atau sama dengan nol', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: 'Tomat Segar', category: 'vegetable', price: 0, quantity: 50 })
        .expect(400);
    });

    it('harus menolak pembuatan produk dengan kuantitas negatif', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: 'Tomat Segar', category: 'vegetable', price: 10000, quantity: -5 })
        .expect(400);
    });

    it('harus mengembalikan error 404 jika supplier tidak ditemukan', async () => {
      await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ supplierId: '00000000-0000-0000-0000-000000000000', varietyId: created.varietyId, warehouseId: created.warehouseId, productName: 'Tomat Segar', category: 'vegetable', price: 15000, quantity: 50 })
        .expect(404);
    });
  });

  describe('GET /api/v1/product/:productId', () => {
    it('harus berhasil mengambil detail produk berdasarkan ID', async () => {
      const res = await request(app).get(`/api/v1/product/${created.productId}`).expect(200);
      expect(res.body.data.productId).toBe(created.productId);
      expect(res.body.data).toHaveProperty('supplier');
    });

    it('harus mengembalikan 404 untuk ID produk yang tidak terdaftar', async () => {
      await request(app).get('/api/v1/product/00000000-0000-0000-0000-000000000000').expect(404);
    });

    it('harus mengembalikan 404 ketika format ID produk tidak valid (bukan UUID)', async () => {
      const res = await request(app).get('/api/v1/product/invalid-id-format');
      expect(res.status).toBe(404); 
    });
  });

  describe('PATCH /api/v1/product/:productId', () => {
    it('harus berhasil memperbarui data produk menggunakan token Admin', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ productName: `Tomat Premium ${testTag}`, status: 'ready', price: 20000, quantity: 100 })
        .expect(200);
      expect(res.body.data.productName).toBe(`Tomat Premium ${testTag}`);
      expect(parseFloat(res.body.data.price)).toBe(20000);
    });

    it('harus berhasil memperbarui HANYA harga produk tanpa mengubah field lain', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 22000 })
        .expect(200);
      expect(parseFloat(res.body.data.price)).toBe(22000);
      expect(res.body.data.productName).toBe(`Tomat Premium ${testTag}`); 
    });

    it('harus menolak pembaruan produk dengan enum status yang tidak valid', async () => {
      await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'STATUS-PALSU' })
        .expect(400);
    });

    it('harus memblokir pembaruan produk jika diakses oleh Customer biasa', async () => {
      await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ price: 25000 })
        .expect(403);
    });

    it('harus menolak pembaruan produk tanpa token otorisasi', async () => {
      await request(app).patch(`/api/v1/product/${created.productId}`).send({ price: 25000 }).expect(401);
    });

    it('harus menolak pembaruan jika harga yang dimasukkan tidak valid', async () => {
      await request(app).patch(`/api/v1/product/${created.productId}`).set('Authorization', `Bearer ${adminToken}`).send({ price: -5000 }).expect(400);
    });

    it('harus menolak pembaruan jika kuantitas yang dimasukkan tidak valid', async () => {
      await request(app).patch(`/api/v1/product/${created.productId}`).set('Authorization', `Bearer ${adminToken}`).send({ quantity: -10 }).expect(400);
    });

    it('harus mengembalikan 404 saat mencoba memperbarui produk yang tidak ada', async () => {
      await request(app).patch('/api/v1/product/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${adminToken}`).send({ price: 25000 }).expect(404);
    });
  });

  describe('DELETE /api/v1/product/:productId', () => {
    beforeAll(async () => {
      const product = await prisma.product.create({
        data: { supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: `Tomat Delete ${testTag}`, category: 'vegetable', price: 15000, quantity: 30 },
      });
      created.secondProductId = product.productId;
    });

    it('harus memblokir penghapusan produk jika diakses tanpa role Admin', async () => {
      const tempProduct = await prisma.product.create({
        data: { supplierId: created.supplierId, varietyId: created.varietyId, warehouseId: created.warehouseId, productName: `Temp ${testTag}`, category: 'vegetable', price: 15000, quantity: 20 },
      });
      await request(app).delete(`/api/v1/product/${tempProduct.productId}`).set('Authorization', `Bearer ${customerToken}`).expect(403);
      await prisma.product.delete({ where: { productId: tempProduct.productId } });
    });

    it('harus menolak penghapusan produk tanpa token otorisasi', async () => {
      await request(app).delete(`/api/v1/product/${created.productId}`).expect(401);
    });

    it('harus mengembalikan 404 saat mencoba menghapus produk yang tidak terdaftar', async () => {
      await request(app).delete('/api/v1/product/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${adminToken}`).expect(404);
    });

    it('harus mengembalikan 404 saat menghapus produk dengan format UUID yang salah', async () => {
      const res = await request(app).delete('/api/v1/product/bukan-uuid').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('harus berhasil menghapus produk secara permanen menggunakan token Admin', async () => {
      await request(app).delete(`/api/v1/product/${created.secondProductId}`).set('Authorization', `Bearer ${adminToken}`).expect(200);
    });

    it('harus mengembalikan 404 saat mencoba menghapus produk yang sudah terhapus sebelumnya', async () => {
      await request(app).delete(`/api/v1/product/${created.secondProductId}`).set('Authorization', `Bearer ${adminToken}`).expect(404);
    });
  });
});