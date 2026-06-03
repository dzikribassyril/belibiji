import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/snap.js', () => {
  return {
    default: {
      createTransaction: vi.fn().mockResolvedValue({
        token: 'mock-midtrans-token-123',
        redirect_url: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/mock-midtrans-token-123'
      })
    }
  };
});

const created = {
  customerUserId: null,
  adminUserId: null,
  supplierUserId: null,
  supplierId: null,
  varietyId: null,
  warehouseId: null,
  productId: null,
  orderIds: [],
};

let testTag;
let app;
let prisma;
let newOrderId;

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Order API', () => {
  let customerToken;
  let adminToken;
  let invalidToken;

  beforeAll(async () => {
    testTag = `test-${Date.now()}`;

    const appModule = await import('../src/app.js');
    const prismaModule = await import('../src/config/db.js');
    app = appModule.default;
    prisma = prismaModule.default;

    const customer = await prisma.user.create({
      data: { name: `Customer ${testTag}`, email: `cust-${testTag}@test.com`, password: 'hash', role: 'CUSTOMER' },
    });
    const admin = await prisma.user.create({
      data: { name: `Admin ${testTag}`, email: `admin-${testTag}@test.com`, password: 'hash', role: 'ADMIN' },
    });
    const supplierUser = await prisma.user.create({
      data: { name: `Supp ${testTag}`, email: `supp-${testTag}@test.com`, password: 'hash', role: 'PETANI' },
    });

    const supplier = await prisma.supplier.create({
      data: { userId: supplierUser.userId, farmName: `Farm ${testTag}`, farmLocation: 'Bandung', verificationStatus: 'verified' },
    });
    const variety = await prisma.seedVariety.create({
      data: { name: `Variety ${testTag}`, plantType: 'vegetable' },
    });
    const warehouse = await prisma.warehouse.create({
      data: { name: `Warehouse ${testTag}`, location: 'Bandung' },
    });

    const product = await prisma.product.create({
      data: {
        supplierId: supplier.supplierId,
        varietyId: variety.varietyId,
        warehouseId: warehouse.warehouseId,
        productName: `Product ${testTag}`,
        category: 'vegetable',
        price: 10000,
        quantity: 50,
      },
    });

    created.customerUserId = customer.userId;
    created.adminUserId = admin.userId;
    created.supplierUserId = supplierUser.userId;
    created.supplierId = supplier.supplierId;
    created.varietyId = variety.varietyId;
    created.warehouseId = warehouse.warehouseId;
    created.productId = product.productId;

    customerToken = buildToken({ userId: customer.userId, email: customer.email, role: 'CUSTOMER' });
    adminToken = buildToken({ userId: admin.userId, email: admin.email, role: 'ADMIN' });
    invalidToken = buildToken({ userId: 9999, email: 'fake@test.com', role: 'CUSTOMER' });
  });

  afterAll(async () => {
    if (created.customerUserId) {
      const testOrders = await prisma.order.findMany({ 
        where: { customerId: created.customerUserId } 
      });
      
      const orderIds = testOrders.map(o => o.orderId);

      if (orderIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
        await prisma.payment.deleteMany({ where: { orderId: { in: orderIds } } });
        await prisma.order.deleteMany({ where: { orderId: { in: orderIds } } });
      }
    }

    // Sisa cleanup standar
    if (created.productId) await prisma.product.deleteMany({ where: { productId: created.productId } });
    if (created.supplierId) await prisma.supplier.deleteMany({ where: { supplierId: created.supplierId } });
    if (created.warehouseId) await prisma.warehouse.deleteMany({ where: { warehouseId: created.warehouseId } });
    if (created.varietyId) await prisma.seedVariety.deleteMany({ where: { varietyId: created.varietyId } });
    if (created.customerUserId) await prisma.user.deleteMany({ where: { userId: created.customerUserId } });
    if (created.adminUserId) await prisma.user.deleteMany({ where: { userId: created.adminUserId } });
    if (created.supplierUserId) await prisma.user.deleteMany({ where: { userId: created.supplierUserId } });

    await prisma.$disconnect();
    vi.restoreAllMocks();
  });

  describe('Negative Scenarios (Validasi & Keamanan)', () => {
    it('harus menolak pembuatan order jika token tidak disediakan', async () => {
      const res = await request(app).post('/api/v1/order').send({});
      expect(res.status).toBe(401);
    });

    it('harus menolak pembuatan order jika keranjang kosong (items array kosong)', async () => {
      const res = await request(app)
        .post('/api/v1/order')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ items: [], shippingAddress: 'Jl. Testing', shippingCost: 15000 });
      expect(res.status).toBe(400);
    });

    it('harus menolak order jika kuantitas melebihi stok gudang', async () => {
      const res = await request(app)
        .post('/api/v1/order')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ productId: created.productId, quantity: 100 }], 
          shippingAddress: 'Jl. Testing',
          shippingCost: 15000
        });

      expect(res.status).toBe(500); 
    });

    it('harus menolak order jika ID produk tidak ditemukan di database', async () => {
      const res = await request(app)
        .post('/api/v1/order')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ productId: 'id-bodong-123', quantity: 1 }],
          shippingAddress: 'Jl. Testing',
          shippingCost: 15000
        });
      expect(res.status).toBe(500);
    });

    it('harus memblokir customer dari mengakses data seluruh order (Role Admin Only)', async () => {
      const res = await request(app)
        .get('/api/v1/order')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('Happy Path (Alur Sukses Utama)', () => {
    it('harus berhasil membuat order baru dan merespons token Midtrans', async () => {
      const res = await request(app)
        .post('/api/v1/order')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ productId: created.productId, quantity: 2 }],
          shippingAddress: 'Jl. Buah Batu, Bandung',
          shippingCost: 15000
        });

      expect(res.status).toBe(201);
      expect(res.body.data.payment.token).toBe('mock-midtrans-token-123');
      
      newOrderId = res.body.data.order.orderId;
      created.orderIds.push(newOrderId);
    });

    it('harus mengurangi stok produk secara otomatis setelah order berhasil (Trigger Database)', async () => {
      const checkProduct = await prisma.product.findUnique({ where: { productId: created.productId } });
      expect(checkProduct.quantity).toBe(48);
    });

    it('harus bisa mengambil detail order berdasarkan ID yang valid', async () => {
      const res = await request(app)
        .get(`/api/v1/order/${newOrderId}`)
        .set('Authorization', `Bearer ${customerToken}`);
      
      expect(res.status).toBe(200);
      expect(res.body.data.orderId).toBe(newOrderId);
    });

    it('harus bisa mengambil ulang token pembayaran Midtrans jika user ingin bayar nanti', async () => {
      const res = await request(app)
        .get(`/api/v1/order/${newOrderId}/payment-token`)
        .set('Authorization', `Bearer ${customerToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBe('mock-midtrans-token-123');
    });

    it('harus membiarkan Admin melihat seluruh daftar order di sistem', async () => {
      const res = await request(app)
        .get('/api/v1/order')
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus mengizinkan Customer membatalkan pesanannya sendiri', async () => {
      const res = await request(app)
        .patch(`/api/v1/order/${newOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.data.orderStatus).toBe('cancelled');
    });

    it('harus mengizinkan Admin menghapus data order secara permanen', async () => {
      const res = await request(app)
        .delete(`/api/v1/order/${newOrderId}`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
    });
  });
  
});