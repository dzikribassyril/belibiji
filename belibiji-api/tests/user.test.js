import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/supabase.js', () => {
  return {
    default: {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: vi.fn().mockResolvedValue({ error: null }),
          getPublicUrl: vi.fn().mockReturnValue({ 
            data: { publicUrl: 'https://mock-supabase.com/mock-image.jpg' } 
          }),
          remove: vi.fn().mockResolvedValue({ error: null })
        })
      }
    }
  };
});

const created = {
  customerUserId: null,
  adminUserId: null,
};

let testTag;
let app;
let prisma;

const debugStep = (step, status, note) => {
  console.info(`[USER][${step}] ${status} ${note}`);
};

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('User API', () => {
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
        phone: '08111111111',
        role: 'CUSTOMER',
        isVerified: true,
      },
    });

    const admin = await prisma.user.create({
      data: {
        name: `Admin ${testTag}`,
        email: `admin-${testTag}@example.com`,
        password: 'hashed-password',
        role: 'ADMIN',
        isVerified: true,
      },
    });

    created.customerUserId = customer.userId;
    created.adminUserId = admin.userId;

    customerToken = buildToken({ userId: customer.userId, email: customer.email, role: 'CUSTOMER' });
    adminToken = buildToken({ userId: admin.userId, email: admin.email, role: 'ADMIN' });
  });

  afterAll(async () => {
    if (created.customerUserId) {
      await prisma.user.deleteMany({ where: { userId: created.customerUserId } });
    }
    if (created.adminUserId) {
      await prisma.user.deleteMany({ where: { userId: created.adminUserId } });
    }

    await prisma.$disconnect();
    vi.restoreAllMocks();
  });

  it('runs complete user profile flow with structured debug', async () => {
    
    // Step 1: Get current authenticated user profile
    const getProfileResponse = await request(app)
      .get('/api/v1/user')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(getProfileResponse.status).toBe(200);
    expect(getProfileResponse.body.data.name).toBe(`Customer ${testTag}`);
    debugStep(1, getProfileResponse.status, 'fetched current user profile');

    // Step 2: Update user profile (Without Image)
    const updateNoImageResponse = await request(app)
      .patch('/api/v1/user')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        city: 'Bandung',
        province: 'Jawa Barat',
        address: 'Jl. Merdeka'
      });

    expect(updateNoImageResponse.status).toBe(200);
    expect(updateNoImageResponse.body.data.city).toBe('Bandung');
    debugStep(2, updateNoImageResponse.status, 'updated profile without image');

    // Step 3: Update user profile (With Image Upload)
    const mockImageBuffer = Buffer.from('fake-image-content');
    
    const updateWithImageResponse = await request(app)
      .patch('/api/v1/user')
      .set('Authorization', `Bearer ${customerToken}`)
      .field('phone', '08999999999') 
      .attach('imageFile', mockImageBuffer, 'profile.jpg');

    expect(updateWithImageResponse.status).toBe(200);
    expect(updateWithImageResponse.body.data.imageUrl).toBe('https://mock-supabase.com/mock-image.jpg');
    expect(updateWithImageResponse.body.data.phone).toBe('08999999999');
    debugStep(3, updateWithImageResponse.status, 'updated profile and mocked supabase upload');

    // Step 4: Admin gets all users
    const getAllUsersResponse = await request(app)
      .get('/api/v1/user/admin')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(getAllUsersResponse.status).toBe(200);
    expect(Array.isArray(getAllUsersResponse.body.data)).toBe(true);
    debugStep(4, getAllUsersResponse.status, 'admin fetched all users list');

    // Step 5: Customer tries to get all users (Should be Forbidden)
    const getAllUsersForbiddenResponse = await request(app)
      .get('/api/v1/user/admin')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(getAllUsersForbiddenResponse.status).toBe(403);
    debugStep(5, getAllUsersForbiddenResponse.status, 'prevented customer from accessing admin route');

    // Step 6: Delete user account
    const deleteUserResponse = await request(app)
      .delete('/api/v1/user')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(deleteUserResponse.status).toBe(200);
    created.customerUserId = null;
    debugStep(6, deleteUserResponse.status, 'deleted current user account and mocked supabase remove');
  });
});