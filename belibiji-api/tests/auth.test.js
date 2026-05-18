import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/emailService.js', () => {
  return {
    sendVerificationEmail: vi.fn().mockResolvedValue(true),
  };
});

const created = {
  userId: null,
};

const testTag = `test-${Date.now()}`;
const testUser = {
  name: `User ${testTag}`,
  email: `user-${testTag}@example.com`,
  password: 'password123',
  phone: '081234567890',
  address: 'Jl. Merdeka No. 10',
  city: 'Bandung',
  province: 'Jawa Barat'
};

let app;
let prisma;

const debugStep = (step, status, note) => {
  console.info(`[AUTH][${step}] ${status} ${note}`);
};

describe('Auth API', () => {
  beforeAll(async () => {
    const appModule = await import('../src/app.js');
    const prismaModule = await import('../src/config/db.js');
    app = appModule.default;
    prisma = prismaModule.default;
  });

  afterAll(async () => {
    if (created.userId) {
      await prisma.user.deleteMany({ where: { userId: created.userId } });
    }
    await prisma.$disconnect();
    vi.restoreAllMocks(); 
  });

  it('runs complete authentication flow with email verification', async () => {
    
    // Step 1: Sign Up Success (User is unverified)
    const signUpResponse = await request(app)
      .post('/api/v1/auth/sign-up')
      .send(testUser);

    expect(signUpResponse.status).toBe(201);
    expect(signUpResponse.body.message).toContain('Please check your email');
    expect(signUpResponse.body.user).toHaveProperty('id');
    
    created.userId = signUpResponse.body.user.id; 
    debugStep(1, signUpResponse.status, 'user signed up successfully (unverified)');

    // Step 2: Sign Up Failed - Email Already Exists
    const signUpDuplicateResponse = await request(app)
      .post('/api/v1/auth/sign-up')
      .send(testUser);

    expect(signUpDuplicateResponse.status).toBe(400);
    debugStep(2, signUpDuplicateResponse.status, 'prevented duplicate user sign up');

    // Step 3: Sign In (BLOCKED because unverified)
    const signInBlockedResponse = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(signInBlockedResponse.status).toBe(403); 
    debugStep(3, signInBlockedResponse.status, 'prevented login for unverified user');

    // Step 4: Resend Verification Email
    const resendResponse = await request(app)
      .post('/api/v1/auth/resend-verification')
      .send({ email: testUser.email });

    expect(resendResponse.status).toBe(200);
    debugStep(4, resendResponse.status, 'verification email resent');

    // Step 5: Verify Email (Simulate clicking the link in email)
    const dbUser = await prisma.user.findUnique({ where: { userId: created.userId } });
    const verifyToken = dbUser.verificationToken;

    const verifyResponse = await request(app)
      .get(`/api/v1/auth/verify-email?token=${verifyToken}`);

    expect(verifyResponse.status).toBe(302); 
    debugStep(5, verifyResponse.status, 'email verified successfully');

    // Step 6: Sign In (SUCCESS because now verified)
    const signInSuccessResponse = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(signInSuccessResponse.status).toBe(200);
    expect(signInSuccessResponse.body).toHaveProperty('token');
    debugStep(6, signInSuccessResponse.status, 'user signed in successfully');

    // Step 7: Sign In Failed - Incorrect Password
    const signInWrongPasswordResponse = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({
        email: testUser.email,
        password: 'wrongpassword456',
      });

    expect(signInWrongPasswordResponse.status).toBe(401); 
    debugStep(7, signInWrongPasswordResponse.status, 'prevented login with wrong password');

    // Step 8: Sign In Failed - User Not Found
    const signInNotFoundResponse = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({
        email: `notfound-${testTag}@example.com`,
        password: 'password123',
      });

    expect(signInNotFoundResponse.status).toBe(404);
    debugStep(8, signInNotFoundResponse.status, 'handled user not found properly');
  });
});