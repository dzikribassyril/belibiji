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

const testTag = `test-${Date.now()}`;
let app;
let prisma;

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
  });

  afterAll(async () => {
    if (created.productId) {
      await prisma.product.deleteMany({ where: { productId: created.productId } });
    }

    if (created.supplierId) {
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

    await prisma.$disconnect();
  });

  it('runs complete supply flow with structured debug', async () => {
    const applyResponse = await request(app)
      .post('/api/v1/supply/suppliers/apply')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        farmName: `Farm ${testTag}`,
        farmLocation: 'Bandung',
      });

    expect(applyResponse.status).toBe(201);
    created.supplierId = applyResponse.body.data.supplierId;
    debugStep(1, applyResponse.status, 'supplier applied');

    const createBeforeVerifyResponse = await request(app)
      .post(`/api/v1/supply/suppliers/${created.supplierId}/products`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        varietyId: created.varietyId,
        warehouseId: created.warehouseId,
        productName: `Product ${testTag}`,
        category: 'vegetable',
        price: 15000,
        quantity: 5,
      });

    expect(createBeforeVerifyResponse.status).toBe(400);
    debugStep(2, createBeforeVerifyResponse.status, 'create blocked before verify');

    const pendingDeniedResponse = await request(app)
      .get('/api/v1/supply/admin/suppliers/pending')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(pendingDeniedResponse.status).toBe(403);
    debugStep(3, pendingDeniedResponse.status, 'customer denied admin endpoint');

    const pendingResponse = await request(app)
      .get('/api/v1/supply/admin/suppliers/pending')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(pendingResponse.status).toBe(200);
    debugStep(4, pendingResponse.status, 'admin sees pending');

    const verifyResponse = await request(app)
      .patch(`/api/v1/supply/admin/suppliers/${created.supplierId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ verificationStatus: 'verified' });

    expect(verifyResponse.status).toBe(200);
    expect(verifyResponse.body.data.verificationStatus).toBe('verified');
    debugStep(5, verifyResponse.status, 'supplier verified');

    const createProductResponse = await request(app)
      .post(`/api/v1/supply/suppliers/${created.supplierId}/products`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        varietyId: created.varietyId,
        warehouseId: created.warehouseId,
        productName: `Product ${testTag}`,
        category: 'vegetable',
        price: 15000,
        quantity: 5,
        description: 'First supply product',
      });

    expect(createProductResponse.status).toBe(201);
    created.productId = createProductResponse.body.data.productId;
    debugStep(6, createProductResponse.status, 'product created');

    const updateProductResponse = await request(app)
      .patch(`/api/v1/supply/suppliers/${created.supplierId}/products/${created.productId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 7, price: 18000 });

    expect(updateProductResponse.status).toBe(200);
    expect(updateProductResponse.body.data.quantity).toBe(7);
    debugStep(7, updateProductResponse.status, 'product updated');

    const updateImageResponse = await request(app)
      .patch(`/api/v1/supply/suppliers/${created.supplierId}/products/${created.productId}/image`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ imageUrl: `https://cdn.example.com/${testTag}.jpg` });

    expect(updateImageResponse.status).toBe(200);
    expect(updateImageResponse.body.data.imageUrl).toContain(testTag);
    debugStep(8, updateImageResponse.status, 'image updated');

    const listProductsResponse = await request(app)
      .get(`/api/v1/supply/suppliers/${created.supplierId}/products`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(listProductsResponse.status).toBe(200);
    expect(Array.isArray(listProductsResponse.body.data)).toBe(true);
    debugStep(9, listProductsResponse.status, `products=${listProductsResponse.body.data.length}`);

    const deleteProductResponse = await request(app)
      .delete(`/api/v1/supply/suppliers/${created.supplierId}/products/${created.productId}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(deleteProductResponse.status).toBe(200);
    created.productId = null;
    debugStep(10, deleteProductResponse.status, 'product deleted');
  });
});
