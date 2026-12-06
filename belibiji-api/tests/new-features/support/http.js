import express from 'express';
import jwt from 'jsonwebtoken';

// Real Express routers, auth and multipart middleware; database/external adapters
// are replaced by vi.mock in each suite. Never imports app.js or loads .env.
export function testApp(routers) {
  const app = express();
  app.use(express.json());
  for (const [prefix, router] of Object.entries(routers)) app.use(`/api/v1/${prefix}`, router);
  app.use((error, req, res, next) => {
    res.status(error.statusCode || 500).json({ message: error.message, code: error.code });
  });
  return app;
}

export const testUser = (role = 'ADMIN', userId = 'user-test') => ({ userId, role, name: 'Penguji', email: 'qa@example.test' });
export const bearer = (userId = 'user-test') => `Bearer ${jwt.sign({ userId }, process.env.JWT_SECRET)}`;
export const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZ1kAAAAASUVORK5CYII=', 'base64');
export const pdf = Buffer.from('%PDF-1.4\n% test fixture only\n%%EOF');
