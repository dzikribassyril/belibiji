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

const testTag = `test-${Date.now()}`;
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
    debugStep('SETUP', '🚀', 'Initializing test suite');
    const appModule = await import('../src/app.js');
    const prismaModule = await import('../src/config/db.js');
    app = appModule.default;
    prisma = prismaModule.default;

    // Create test users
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

    // Create test supplier
    const supplier = await prisma.supplier.create({
      data: {
        userId: supplierUser.userId,
        farmName: `Farm ${testTag}`,
        farmLocation: 'Bandung',
        verificationStatus: 'verified',
      },
    });

    // Create test variety
    const variety = await prisma.seedVariety.create({
      data: {
        name: `Variety ${testTag}`,
        plantType: 'vegetable',
      },
    });

    // Create test warehouse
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

    // Delete all products with this supplier first (foreign key constraint)
    if (created.supplierId) {
      await prisma.product.deleteMany({ where: { supplierId: created.supplierId } });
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

    if (created.supplierUserId) {
      await prisma.user.deleteMany({ where: { userId: created.supplierUserId } });
    }

    debugStep('CLEANUP', '✅', 'Cleanup completed');
  });

  // ==================== GET ALL PRODUCTS ====================
  describe('GET /api/v1/product', () => {
    it('should get all products', async () => {
      const res = await request(app)
        .get('/api/v1/product')
        .expect(200);

      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
      debugStep('GET_ALL', '✅', 'Retrieved all products');
    });

    it('should filter products by category', async () => {
      const res = await request(app)
        .get('/api/v1/product')
        .query({ category: 'vegetable' })
        .expect(200);

      expect(res.body).toHaveProperty('data');
      if (res.body.data.length > 0) {
        res.body.data.forEach((product) => {
          expect(product.category).toBe('vegetable');
        });
      }
      debugStep('FILTER', '✅', 'Filtered by category');
    });

    it('should search products by name', async () => {
      const res = await request(app)
        .get('/api/v1/product')
        .query({ search: 'Tomat' })
        .expect(200);

      expect(res.body).toHaveProperty('data');
      debugStep('SEARCH', '✅', 'Searched by product name');
    });
  });

  // ==================== CREATE PRODUCT ====================
  describe('POST /api/v1/product', () => {
    it('should create a product successfully as admin', async () => {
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

      expect(res.body).toHaveProperty('message', 'product created successfully');
      expect(res.body.data).toHaveProperty('productId');
      expect(res.body.data.productName).toBe(`Tomat Segar ${testTag}`);
      expect(res.body.data.status).toBe('requested');
      expect(parseFloat(res.body.data.price)).toBe(15000);

      created.productId = res.body.data.productId;
      debugStep('CREATE', '✅', 'Product created successfully');
    });

    it('should fail to create product without admin role', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: 'Tomat Segar',
          category: 'vegetable',
          price: 15000,
          quantity: 50,
        })
        .expect(403);

      debugStep('CREATE', '⚠️ ', 'Non-admin user blocked');
    });

    it('should fail to create product without authentication', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .send({
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: 'Tomat Segar',
          category: 'vegetable',
          price: 15000,
          quantity: 50,
        })
        .expect(401);

      debugStep('CREATE', '⚠️ ', 'Unauthenticated request blocked');
    });

    it('should fail to create product with missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          supplierId: created.supplierId,
          // Missing varietyId, warehouseId, etc.
          productName: 'Tomat Segar',
        })
        .expect(400);

      expect(res.body).toHaveProperty('message');
      debugStep('CREATE', '⚠️ ', 'Missing fields validation passed');
    });

    it('should fail to create product with price <= 0', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: 'Tomat Segar',
          category: 'vegetable',
          price: 0,
          quantity: 50,
        })
        .expect(400);

      expect(res.body.message).toMatch(/price/i);
      debugStep('CREATE', '⚠️ ', 'Invalid price validation passed');
    });

    it('should fail to create product with non-existent supplier', async () => {
      const res = await request(app)
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          supplierId: '00000000-0000-0000-0000-000000000000',
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: 'Tomat Segar',
          category: 'vegetable',
          price: 15000,
          quantity: 50,
        })
        .expect(404);

      expect(res.body.message).toMatch(/supplier|not found/i);
      debugStep('CREATE', '⚠️ ', 'Non-existent supplier validation passed');
    });
  });

  // ==================== GET PRODUCT BY ID ====================
  describe('GET /api/v1/product/:productId', () => {
    it('should get product by id', async () => {
      const res = await request(app)
        .get(`/api/v1/product/${created.productId}`)
        .expect(200);

      expect(res.body).toHaveProperty('data');
      expect(res.body.data.productId).toBe(created.productId);
      expect(res.body.data).toHaveProperty('supplier');
      expect(res.body.data).toHaveProperty('variety');
      expect(res.body.data).toHaveProperty('warehouse');
      debugStep('GET_BY_ID', '✅', 'Product retrieved successfully');
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .get('/api/v1/product/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(res.body).toHaveProperty('message', 'product not found');
      debugStep('GET_BY_ID', '⚠️ ', '404 returned for non-existent product');
    });
  });

  // ==================== UPDATE PRODUCT ====================
  describe('PATCH /api/v1/product/:productId', () => {
    it('should update product successfully as admin', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          productName: `Tomat Premium ${testTag}`,
          status: 'ready',
          price: 20000,
          quantity: 100,
          description: 'Updated description',
        })
        .expect(200);

      expect(res.body.message).toBe('product updated successfully');
      expect(res.body.data.productName).toBe(`Tomat Premium ${testTag}`);
      expect(res.body.data.status).toBe('ready');
      expect(parseFloat(res.body.data.price)).toBe(20000);
      expect(parseInt(res.body.data.quantity)).toBe(100);
      debugStep('UPDATE', '✅', 'Product updated successfully');
    });

    it('should fail to update product without admin role', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ price: 25000 })
        .expect(403);

      debugStep('UPDATE', '⚠️ ', 'Non-admin user blocked');
    });

    it('should fail to update product without authentication', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .send({ price: 25000 })
        .expect(401);

      debugStep('UPDATE', '⚠️ ', 'Unauthenticated request blocked');
    });

    it('should fail to update with invalid price', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: -5000 })
        .expect(400);

      expect(res.body.message).toMatch(/price/i);
      debugStep('UPDATE', '⚠️ ', 'Invalid price validation passed');
    });

    it('should fail to update with invalid quantity', async () => {
      const res = await request(app)
        .patch(`/api/v1/product/${created.productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: -10 })
        .expect(400);

      expect(res.body.message).toMatch(/quantity/i);
      debugStep('UPDATE', '⚠️ ', 'Invalid quantity validation passed');
    });

    it('should return 404 when updating non-existent product', async () => {
      const res = await request(app)
        .patch('/api/v1/product/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 25000 })
        .expect(404);

      expect(res.body.message).toMatch(/not found/i);
      debugStep('UPDATE', '⚠️ ', '404 returned for non-existent product');
    });
  });

  // ==================== DELETE PRODUCT ====================
  describe('DELETE /api/v1/product/:productId', () => {
    beforeAll(async () => {
      // Create a second product for deletion test
      const product = await prisma.product.create({
        data: {
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: `Tomat Delete ${testTag}`,
          category: 'vegetable',
          price: 15000,
          quantity: 30,
        },
      });
      created.secondProductId = product.productId;
      debugStep('SETUP', '✅', 'Second product created for deletion test');
    });

    it('should delete product successfully as admin', async () => {
      const res = await request(app)
        .delete(`/api/v1/product/${created.secondProductId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('message', 'product deleted successfully');
      debugStep('DELETE', '✅', 'Product deleted successfully');
    });

    it('should fail to delete product without admin role', async () => {
      // Create another product for this test
      const tempProduct = await prisma.product.create({
        data: {
          supplierId: created.supplierId,
          varietyId: created.varietyId,
          warehouseId: created.warehouseId,
          productName: `Temp Product ${testTag}`,
          category: 'vegetable',
          price: 15000,
          quantity: 20,
        },
      });

      const res = await request(app)
        .delete(`/api/v1/product/${tempProduct.productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      // Cleanup
      await prisma.product.delete({ where: { productId: tempProduct.productId } });
      debugStep('DELETE', '⚠️ ', 'Non-admin user blocked');
    });

    it('should fail to delete product without authentication', async () => {
      const res = await request(app)
        .delete(`/api/v1/product/${created.productId}`)
        .expect(401);

      debugStep('DELETE', '⚠️ ', 'Unauthenticated request blocked');
    });

    it('should return 404 when deleting non-existent product', async () => {
      const res = await request(app)
        .delete('/api/v1/product/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(res.body).toHaveProperty('message', 'product not found');
      debugStep('DELETE', '⚠️ ', '404 returned for non-existent product');
    });
  });
});