import { beforeEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ fail: false, transactions: 0, restored: 0, concurrentPaid: false }));
vi.mock('../config/snap.js', () => ({ default: { transaction: { cancel: async () => { if (state.fail) throw new Error('unavailable'); } } } }));
vi.mock('../config/db.js', () => ({ default: {
  order: { findUnique: async () => ({ orderId: 'o1', customerId: 'u1', payment: { paymentStatus: 'pending' } }) },
  $transaction: async (callback) => {
    state.transactions++;
    return callback({
      payment: { updateMany: async () => ({ count: state.concurrentPaid ? 0 : 1 }) },
      orderItem: { findMany: async () => [{ productId: 'p1', quantity: 2 }] },
      product: { update: async () => { state.restored++; } },
      order: { update: async () => ({}) },
    });
  },
} }));
import { cancelOrder } from './order.controller.js';
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(data) { this.body = data; return this; } });
const request = { params: { orderId: 'o1' }, user: { userId: 'u1' } };
beforeEach(() => { state.fail = false; state.transactions = 0; state.restored = 0; state.concurrentPaid = false; });
it('does not release stock when Midtrans cancellation fails', async () => {
  state.fail = true;
  const res = response();
  await cancelOrder(request, res, (error) => { throw error; });
  expect(res.code).toBe(409);
  expect(state.transactions).toBe(0);
  expect(state.restored).toBe(0);
});
it('does not release stock if payment was settled concurrently', async () => {
  state.concurrentPaid = true;
  let error;
  await cancelOrder(request, response(), (e) => { error = e; });
  expect(error.statusCode).toBe(409);
  expect(state.restored).toBe(0);
});
