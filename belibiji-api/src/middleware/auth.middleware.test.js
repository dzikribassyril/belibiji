import { describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';

vi.mock('../config/db.js', () => ({ default: { user: { findUnique: vi.fn() } } }));
import { authenticate } from './auth.middleware.js';

describe('authenticate', () => {
  it('menolak token tidak valid dengan status 401', async () => {
    const next = vi.fn();
    await authenticate({ headers: { authorization: 'Bearer invalid' } }, {}, next);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('menolak token kedaluwarsa dengan status 401', async () => {
    process.env.JWT_SECRET = 'test-secret';
    const token = jwt.sign({ userId: 'test' }, process.env.JWT_SECRET, { expiresIn: -1 });
    const next = vi.fn();
    await authenticate({ headers: { authorization: `Bearer ${token}` } }, {}, next);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });
});
