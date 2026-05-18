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

const testTag = `test-${Date.now()}`;
let app;
let prisma;

const debugStep = (step, status, note) => {
  console.info(`[ORDER][${step}] ${status} ${note}`);
};

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Order API', () => {
  let customerToken;
  let adminToken;

  beforeAll(async () => {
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
  });

  afterAll(async () => {
    if (created.orderIds.length > 0) {
      await prisma.orderItem.deleteMany({ where: { orderId: { in: created.orderIds } } });
      await prisma.payment.deleteMany({ where: { orderId: { in: created.orderIds } } });
      await prisma.order.deleteMany({ where: { orderId: { in: created.orderIds } } });
    }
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

  it('runs complete order flow with structured debug', async () => {
    
    const createResponse = await request(app)
      .post('/api/v1/order')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [
          { productId: created.productId, quantity: 2 }
        ],
        shippingAddress: 'Jl. Testing No 1',
        shippingCost: 15000
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.payment.token).toBe('mock-midtrans-token-123');
    
    const newOrderId = createResponse.body.data.order.orderId;
    created.orderIds.push(newOrderId);
    debugStep(1, createResponse.status, 'order created & midtrans mocked successfully');

    const checkProduct = await prisma.product.findUnique({ where: { productId: created.productId } });
    expect(checkProduct.quantity).toBe(48);
    debugStep(2, 200, 'stock decremented automatically via transaction');

    const getByIdResponse = await request(app)
      .get(`/api/v1/order/${newOrderId}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(getByIdResponse.status).toBe(200);
    expect(getByIdResponse.body.data.orderId).toBe(newOrderId);
    debugStep(3, getByIdResponse.status, 'fetched order by ID');

    const tokenResponse = await request(app)
      .get(`/api/v1/order/${newOrderId}/payment-token`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(tokenResponse.status).toBe(200);
    expect(tokenResponse.body.data.token).toBe('mock-midtrans-token-123');
    debugStep(4, tokenResponse.status, 'payment token retrieved again');

    const cancelResponse = await request(app)
      .patch(`/api/v1/order/${newOrderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(cancelResponse.status).toBe(200);
    expect(cancelResponse.body.data.orderStatus).toBe('cancelled');
    debugStep(5, cancelResponse.status, 'order cancelled successfully');

    const getAllResponse = await request(app)
      .get('/api/v1/order')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(getAllResponse.status).toBe(200);
    expect(Array.isArray(getAllResponse.body.data)).toBe(true);
    debugStep(6, getAllResponse.status, 'admin fetched all orders');

    const deleteResponse = await request(app)
      .delete(`/api/v1/order/${newOrderId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteResponse.status).toBe(200);
    debugStep(7, deleteResponse.status, 'admin deleted the order');
  });
});