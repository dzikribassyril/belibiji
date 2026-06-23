import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/emailService.js', () => {
  return {
    sendVerificationEmail: vi.fn().mockResolvedValue(true),
  };
});

let testTag;
let app;
let prisma;
let createdUserId;
let verifyToken;

const testUser = {};

describe('Auth API', () => {
  beforeAll(async () => {
    testTag = `test-${Date.now()}`;
    testUser.name = `User ${testTag}`;
    testUser.email = `user-${testTag}@example.com`;
    testUser.password = 'password123';
    testUser.phone = '081234567890';
    testUser.address = 'Jl. Merdeka No. 10';
    testUser.city = 'Bandung';
    testUser.province = 'Jawa Barat';

    const appModule = await import('../src/app.js');
    const prismaModule = await import('../src/config/db.js');
    app = appModule.default;
    prisma = prismaModule.default;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { contains: testTag } }
    });
    
    await prisma.$disconnect();
    vi.restoreAllMocks(); 
  });

  describe('Sign Up Flow', () => {
    it('harus berhasil mendaftarkan akun baru dengan status unverified', async () => {
      const res = await request(app).post('/api/v1/auth/sign-up').send(testUser);
      expect(res.status).toBe(201);
      expect(res.body.message).toContain('Please check your email');
      
      createdUserId = res.body.user.id;
    });

    it('harus menolak pendaftaran jika menggunakan email yang sudah ada', async () => {
      const res = await request(app).post('/api/v1/auth/sign-up').send(testUser);
      expect(res.status).toBe(400);
    });
  });

  describe('Pre-Verification Restrictions', () => {
    it('harus memblokir percobaan login pada akun yang belum diverifikasi', async () => {
      const res = await request(app).post('/api/v1/auth/sign-in').send({
        email: testUser.email,
        password: testUser.password,
      });
      expect(res.status).toBe(403); 
    });

    it('harus berhasil mengirim ulang link verifikasi email ke pengguna', async () => {
      const res = await request(app).post('/api/v1/auth/resend-verification').send({ email: testUser.email });
      expect(res.status).toBe(200);
    });
  });

  describe('Verification & Authentication', () => {
    it('harus berhasil memverifikasi akun pengguna via token link email', async () => {
      const dbUser = await prisma.user.findUnique({ where: { userId: createdUserId } });
      verifyToken = dbUser.verificationToken;

      const res = await request(app).get(`/api/v1/auth/verify-email?token=${verifyToken}`);
      expect(res.status).toBe(302);
    });

    it('harus mengizinkan login dan mengembalikan token JWT setelah akun aktif', async () => {
      const res = await request(app).post('/api/v1/auth/sign-in').send({
        email: testUser.email,
        password: testUser.password,
      });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
    });
  });

  describe('Negative Login Scenarios', () => {
    it('harus menolak akses jika pengguna salah memasukkan password', async () => {
      const res = await request(app).post('/api/v1/auth/sign-in').send({
        email: testUser.email,
        password: 'wrongpassword456',
      });
      expect(res.status).toBe(401); 
    });

    it('harus mengembalikan error 404 jika email tidak ditemukan di sistem', async () => {
      const res = await request(app).post('/api/v1/auth/sign-in').send({
        email: `notfound-${testTag}@example.com`,
        password: 'password123',
      });
      expect(res.status).toBe(404);
    });
  });
});