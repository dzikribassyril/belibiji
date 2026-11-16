import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ status: 'pending', collected: 0, notification: {}, orderUpdates: 0, productWhere: null, product: null }));
vi.mock('../config/snap.js', () => ({ default: { transaction: { notification: vi.fn(async () => state.notification) } } }));
vi.mock('../config/supabase.js', () => ({ default: {} }));
vi.mock('../config/db.js', () => ({ default: {
  product: {
    findMany: vi.fn(async ({ where }) => { state.productWhere = where; return []; }),
    count: vi.fn(async () => 0),
    findUnique: vi.fn(async () => state.product),
  },
  donation: { findUnique: vi.fn(async () => ({ donationId: 'd1', campaignId: 'c1', amount: 100, paymentStatus: 'pending' })) },
  order: { findUnique: vi.fn(async () => ({ orderId: 'o1', orderStatus: 'pending', totalPrice: 100, payment: { paymentStatus: 'pending' }, orderItems: [] })) },
  $transaction: async (callback) => callback({
    payment: { updateMany: async () => ({ count: 0 }) },
    order: { update: async () => { state.orderUpdates++; } },
    donation: {
      update: async ({ data }) => { state.status = data.paymentStatus; return { paymentStatus: state.status }; },
      updateMany: async ({ where, data }) => {
        if (state.status !== where.paymentStatus) return { count: 0 };
        state.status = data.paymentStatus; return { count: 1 };
      },
    },
    conservationCampaign: { update: async ({ data }) => { state.collected += data.collectedAmount.increment ?? -data.collectedAmount.decrement; } },
  }),
} }));

import { midtransNotification } from './midtrans.controller.js';
import { getProducts, getProductById } from './product.controller.js';

describe('notifikasi pembayaran donasi', () => {
  beforeEach(() => { state.status = 'pending'; state.collected = 0; state.notification = { order_id: 'DONATION-d1', transaction_status: 'settlement', gross_amount: '100', payment_type: 'bank_transfer' }; });
  const call = () => midtransNotification({ body: {} }, { status() { return this; }, json() { return this; } }, (error) => { throw error; });

  it('tidak menghitung notifikasi pembayaran yang sama dua kali', async () => {
    await Promise.all([call(), call()]);
    expect(state.status).toBe('paid');
    expect(state.collected).toBe(100);
  });

  it.each([['expire', 'expired'], ['cancel', 'cancelled'], ['deny', 'failed']])('memetakan %s ke %s', async (incoming, expected) => {
    state.notification.transaction_status = incoming;
    await call();
    expect(state.status).toBe(expected);
    expect(state.collected).toBe(0);
  });
});

describe('notifikasi pembayaran pesanan', () => {
  it('tidak memproses pesanan jika pembaruan pembayaran kalah dengan pembatalan', async () => {
    state.orderUpdates = 0;
    state.notification = { order_id: 'ORDER-o1', transaction_status: 'settlement', gross_amount: '100', payment_type: 'bank_transfer' };
    await midtransNotification({ body: {} }, { status() { return this; }, json() { return this; } }, (error) => { throw error; });
    expect(state.orderUpdates).toBe(0);
  });
});

describe('katalog produk', () => {
  const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(data) { this.body = data; return this; } });
  const next = (error) => { throw error; };

  it('membatasi daftar publik pada produk yang ditayangkan', async () => {
    await getProducts({ query: {} }, response(), next);
    expect(state.productWhere.status).toEqual({ in: ['ready', 'out_of_stock'] });
  });

  it('tetap memberikan seluruh status kepada admin', async () => {
    await getProducts({ query: {}, user: { role: 'ADMIN' } }, response(), next);
    expect(state.productWhere.status).toBeUndefined();
  });

  it('menyembunyikan detail produk yang belum tayang dari publik', async () => {
    state.product = { productId: 'p1', status: 'requested' };
    const res = response();
    await getProductById({ params: { productId: 'p1' } }, res, next);
    expect(res.code).toBe(404);
    const admin = response();
    await getProductById({ params: { productId: 'p1' }, user: { role: 'ADMIN' } }, admin, next);
    expect(admin.code).toBe(200);
  });
});
