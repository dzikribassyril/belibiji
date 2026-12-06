import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ donation: null, total: 0 }));
vi.mock('../config/supabase.js', () => ({ default: {} }));
vi.mock('../config/snap.js', () => ({ default: {} }));
vi.mock('../config/db.js', () => ({ default: {
  donation: { findUnique: async () => state.donation },
  $transaction: async (callback) => callback({
    $queryRaw: async () => [],
    donation: {
      findUnique: async () => state.donation,
      update: async ({ data }) => (state.donation = { ...state.donation, ...data }),
      delete: async () => { state.donation = null; },
    },
    conservationCampaign: { update: async ({ data }) => {
      state.total += data.collectedAmount.increment ?? -data.collectedAmount.decrement;
    } },
  }),
} }));

import { updateDonation, deleteDonation } from './donation.controller.js';

const response = () => ({ status() { return this; }, json(data) { return data; } });
const next = (error) => { throw error; };
const request = (body = {}) => ({ params: { donationId: 'd1' }, user: { userId: 'admin', role: 'ADMIN' }, body });

describe('konsistensi total donasi', () => {
  beforeEach(() => {
    state.donation = { donationId: 'd1', campaignId: 'c1', amount: 100, paymentStatus: 'paid' };
    state.total = 100;
  });

  it('tidak mengubah total saat hanya metode pembayaran diperbarui', async () => {
    await updateDonation(request({ paymentMethod: 'transfer' }), response(), next);
    expect(state.total).toBe(100);
    expect(state.donation.paymentStatus).toBe('paid');
  });

  it('mengurangi total saat status paid berubah', async () => {
    await updateDonation(request({ paymentStatus: 'failed' }), response(), next);
    expect(state.total).toBe(0);
  });

  it('mengurangi total saat donasi paid dihapus', async () => {
    await deleteDonation(request(), response(), next);
    expect(state.total).toBe(0);
    expect(state.donation).toBeNull();
  });
});
