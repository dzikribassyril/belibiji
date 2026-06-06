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

let testTag;
let app;
let prisma;
let customerUserId;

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

    customerUserId = customer.userId;

    customerToken = buildToken({ userId: customer.userId, email: customer.email, role: 'CUSTOMER' });
    adminToken = buildToken({ userId: admin.userId, email: admin.email, role: 'ADMIN' });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { contains: testTag } }
    });

    await prisma.$disconnect();
    vi.restoreAllMocks();
  });

  describe('User Profile Management', () => {
    it('harus berhasil mengambil profil pengguna yang sedang login', async () => {
      const res = await request(app).get('/api/v1/user').set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe(`Customer ${testTag}`);
    });

    it('harus berhasil memperbarui data teks profil tanpa upload gambar', async () => {
      const res = await request(app)
        .patch('/api/v1/user')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ city: 'Bandung', province: 'Jawa Barat', address: 'Jl. Merdeka' });

      expect(res.status).toBe(200);
      expect(res.body.data.city).toBe('Bandung');
    });

    it('harus memproses unggahan gambar dan memperbarui profil melalui Mock Supabase', async () => {
      const mockImageBuffer = Buffer.from('fake-image-content');
      const res = await request(app)
        .patch('/api/v1/user')
        .set('Authorization', `Bearer ${customerToken}`)
        .field('phone', '08999999999') 
        .attach('imageFile', mockImageBuffer, 'profile.jpg');

      expect(res.status).toBe(200);
      expect(res.body.data.imageUrl).toBe('https://mock-supabase.com/mock-image.jpg');
    });
  });

  describe('Admin Operations', () => {
    it('harus mengizinkan Admin untuk mengambil seluruh data pengguna sistem', async () => {
      const res = await request(app).get('/api/v1/user/admin').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('harus memblokir Customer biasa untuk mengakses daftar semua pengguna', async () => {
      const res = await request(app).get('/api/v1/user/admin').set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('Account Termination', () => {
    it('harus mengizinkan pengguna untuk menghapus akun mereka sendiri secara permanen', async () => {
      const res = await request(app).delete('/api/v1/user').set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(200);
    });

    it('harus menolak request dengan 401/404 jika token digunakan setelah akun terhapus', async () => {
      const res = await request(app).get('/api/v1/user').set('Authorization', `Bearer ${customerToken}`);
      expect([401, 404]).toContain(res.status);
    });
  });
});