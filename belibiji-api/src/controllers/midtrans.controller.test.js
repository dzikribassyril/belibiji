import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ status: 'pending', collected: 0, notification: {} }));
vi.mock('../config/snap.js', () => ({ default: { transaction: { notification: vi.fn(async () => state.notification) } } }));
vi.mock('../config/db.js', () => ({ default: {
  donation: { findUnique: vi.fn(async () => ({ donationId: 'd1', campaignId: 'c1', amount: 100, paymentStatus: 'pending' })) },
  $transaction: async (callback) => callback({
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
