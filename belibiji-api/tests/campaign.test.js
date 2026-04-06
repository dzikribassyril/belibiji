import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const created = {
  customerUserId: null,
  adminUserId: null,
  varietyId: null,
  campaignId: null,
  donationId: null,
};

const testTag = `test-${Date.now()}`;
let app;
let prisma;

const debugStep = (step, status, note) => {
  console.info(`[CAMPAIGN][${step}] ${status} ${note}`);
};

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Campaign API', () => {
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
    if (created.donationId) {
      await prisma.donation.deleteMany({ where: { donationId: created.donationId } });
    }

    if (created.campaignId) {
      await prisma.conservationCampaign.deleteMany({ where: { campaignId: created.campaignId } });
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

  it('runs complete campaign flow with structured debug', async () => {
    // Step 1: Get all campaigns (no auth required)
    const getAllResponse = await request(app)
      .get('/api/v1/campaign/conservations');

    expect(getAllResponse.status).toBe(200);
    expect(Array.isArray(getAllResponse.body.data)).toBe(true);
    debugStep(1, getAllResponse.status, `campaigns fetched, total=${getAllResponse.body.data.length}`);

    // Step 2: Customer tries to create campaign (should fail - not admin)
    const createAsCustomerResponse = await request(app)
      .post('/api/v1/campaign/conservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        varietyId: created.varietyId,
        title: `Campaign ${testTag}`,
        description: 'Test conservation campaign',
        targetAmount: 5000000,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active',
      });

    expect(createAsCustomerResponse.status).toBe(403);
    debugStep(2, createAsCustomerResponse.status, 'customer denied campaign creation');

    // Step 3: Admin creates campaign successfully
    const createResponse = await request(app)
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

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.title).toBe(`Campaign ${testTag}`);
    created.campaignId = createResponse.body.data.campaignId;
    debugStep(3, createResponse.status, 'campaign created');

    // Step 4: Get campaign by ID
    const getByIdResponse = await request(app)
      .get(`/api/v1/campaign/conservations/${created.campaignId}`);

    expect(getByIdResponse.status).toBe(200);
    expect(getByIdResponse.body.data.campaignId).toBe(created.campaignId);
    debugStep(4, getByIdResponse.status, 'campaign fetched by ID');

    // Step 5: Update campaign (admin only)
    const updateResponse = await request(app)
      .patch(`/api/v1/campaign/conservations/${created.campaignId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Campaign ${testTag} Updated`,
        targetAmount: 7500000,
        status: 'active',
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.title).toContain('Updated');
    debugStep(5, updateResponse.status, 'campaign updated');

    // Step 6: Customer creates donation
    const createDonationResponse = await request(app)
      .post('/api/v1/campaign/donations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        campaignId: created.campaignId,
        amount: 500000,
        paymentMethod: 'bank_transfer',
      });

    expect(createDonationResponse.status).toBe(201);
    created.donationId = createDonationResponse.body.data.donationId;
    debugStep(6, createDonationResponse.status, 'donation created');

    // Step 7: Get donation by ID
    const getDonationResponse = await request(app)
      .get(`/api/v1/campaign/donations/${created.donationId}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(getDonationResponse.status).toBe(200);
    expect(getDonationResponse.body.data.donationId).toBe(created.donationId);
    debugStep(7, getDonationResponse.status, 'donation fetched by ID');

    // Step 8: Admin gets all donations
    const getAllDonationsResponse = await request(app)
      .get('/api/v1/campaign/admin/donations')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(getAllDonationsResponse.status).toBe(200);
    expect(Array.isArray(getAllDonationsResponse.body.data)).toBe(true);
    debugStep(8, getAllDonationsResponse.status, `donations fetched, total=${getAllDonationsResponse.body.data.length}`);

    // Step 9: Customer cannot access admin donations endpoint
    const customerAccessDeniedResponse = await request(app)
      .get('/api/v1/campaign/admin/donations')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(customerAccessDeniedResponse.status).toBe(403);
    debugStep(9, customerAccessDeniedResponse.status, 'customer denied access to admin donations');

    // Step 10: Update donation (customer updates own donation)
    const updateDonationResponse = await request(app)
      .patch(`/api/v1/campaign/donations/${created.donationId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        amount: 750000,
      });

    expect(updateDonationResponse.status).toBe(200);
    expect(updateDonationResponse.body.data.amount).toBe(750000);
    debugStep(10, updateDonationResponse.status, 'donation updated');

    // Step 11: Delete donation (admin can delete)
    const deleteDonationResponse = await request(app)
      .delete(`/api/v1/campaign/donations/${created.donationId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteDonationResponse.status).toBe(200);
    created.donationId = null;
    debugStep(11, deleteDonationResponse.status, 'donation deleted');

    // Step 12: Delete campaign (admin only)
    const deleteResponse = await request(app)
      .delete(`/api/v1/campaign/conservations/${created.campaignId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteResponse.status).toBe(200);
    created.campaignId = null;
    debugStep(12, deleteResponse.status, 'campaign deleted');

    // Step 13: Verify campaign is deleted
    const verifyDeleteResponse = await request(app)
      .get(`/api/v1/campaign/conservations/${created.campaignId}`);

    expect(verifyDeleteResponse.status).toBe(404);
    debugStep(13, verifyDeleteResponse.status, 'campaign deletion verified');
  });
});