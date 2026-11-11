import { describe, expect, it, vi } from 'vitest';
import { cancelPendingOrder, applyOrderPaymentNotification } from '../src/services/orderPaymentService.js';
import { changeDonationPayment, deleteDonationWithAccounting, deleteUserWithDonationAccounting } from '../src/services/donationAccountingService.js';

const orderStore = ({ paymentStatus = 'pending', orderStatus = 'pending', quantity = 8 } = {}) => {
  const state = { paymentStatus, orderStatus, quantity };
  const tx = {
    payment: {
      updateMany: vi.fn(async ({ where, data }) => {
        if (state.paymentStatus !== where.paymentStatus) return { count: 0 };
        state.paymentStatus = data.paymentStatus;
        return { count: 1 };
      }),
    },
    order: {
      updateMany: vi.fn(async ({ where, data }) => {
        if (where.orderStatus?.not === state.orderStatus) return { count: 0 };
        state.orderStatus = data.orderStatus;
        return { count: 1 };
      }),
    },
    orderItem: { findMany: vi.fn(async () => [{ productId: 'p1', quantity: 2 }]) },
    product: { update: vi.fn(async ({ data }) => { state.quantity += data.quantity.increment; }) },
  };
  return { state, tx, prisma: { $transaction: async (callback) => callback(tx) } };
};

describe('order payment and stock transitions', () => {
  it('restores reserved stock only once on cancellation', async () => {
    const { state, prisma } = orderStore();
    expect(await cancelPendingOrder(prisma, 'o1')).toBe(true);
    expect(await cancelPendingOrder(prisma, 'o1')).toBe(false);
    expect(state).toEqual({ paymentStatus: 'cancelled', orderStatus: 'cancelled', quantity: 10 });
  });

  it('does not mark a cancelled order as paid when a delayed webhook arrives', async () => {
    const { state, prisma } = orderStore();
    await cancelPendingOrder(prisma, 'o1');
    expect(await applyOrderPaymentNotification(prisma, 'o1', 'paid', 'bank_transfer')).toBe(false);
    expect(state).toEqual({ paymentStatus: 'cancelled', orderStatus: 'cancelled', quantity: 10 });
  });

  it('restores stock once on repeated expired notifications', async () => {
    const { state, prisma } = orderStore();
    expect(await applyOrderPaymentNotification(prisma, 'o1', 'expired', 'bank_transfer')).toBe(true);
    expect(await applyOrderPaymentNotification(prisma, 'o1', 'expired', 'bank_transfer')).toBe(false);
    expect(state).toEqual({ paymentStatus: 'expired', orderStatus: 'cancelled', quantity: 10 });
  });

  it('does not refund stock after payment has been recorded as paid', async () => {
    const { state, prisma } = orderStore();
    expect(await applyOrderPaymentNotification(prisma, 'o1', 'paid', 'bank_transfer')).toBe(true);
    expect(await cancelPendingOrder(prisma, 'o1')).toBe(false);
    expect(state).toEqual({ paymentStatus: 'paid', orderStatus: 'processing', quantity: 8 });
  });
});

describe('donation accounting', () => {
  const donationStore = () => {
    const state = { status: 'paid', amount: 5000, collected: 5000, deleted: false, reference: 'DONATION-d1-new' };
    const tx = {
      donation: {
        findUnique: vi.fn(async () => state.deleted ? null : ({ donationId: 'd1', campaignId: 'c1', amount: state.amount, paymentStatus: state.status, transactionReference: state.reference })),
        updateMany: vi.fn(async ({ where, data }) => {
          if (state.status !== where.paymentStatus || (where.transactionReference && where.transactionReference !== state.reference)) return { count: 0 };
          state.status = data.paymentStatus ?? state.status;
          return { count: 1 };
        }),
        deleteMany: vi.fn(async ({ where }) => {
          if (state.status === 'pending') return { count: 0 };
          state.deleted = true;
          return { count: 1 };
        }),
      },
      conservationCampaign: { update: vi.fn(async ({ data }) => {
        state.collected += Number(data.collectedAmount.increment ?? 0) - Number(data.collectedAmount.decrement ?? 0);
      }) },
    };
    return { state, prisma: { $transaction: async (callback) => callback(tx) } };
  };

  it('leaves collected amount unchanged when editing a paid donation without changing its status', async () => {
    const { state, prisma } = donationStore();
    await changeDonationPayment(prisma, 'd1', undefined, { paymentMethod: 'bank_transfer' });
    expect(state.collected).toBe(5000);
  });

  it('subtracts a paid donation once when it is deleted', async () => {
    const { state, prisma } = donationStore();
    await deleteDonationWithAccounting(prisma, 'd1');
    expect(state.collected).toBe(0);
    expect(state.deleted).toBe(true);
  });

  it('does not count duplicate paid notifications twice', async () => {
    const { state, prisma } = donationStore();
    state.status = 'pending';
    state.collected = 0;
    await changeDonationPayment(prisma, 'd1', 'paid', {}, 'pending');
    expect(await changeDonationPayment(prisma, 'd1', 'paid', {}, 'pending')).toBeNull();
    expect(state.collected).toBe(5000);
  });

  it('ignores a webhook for a superseded donation payment attempt', async () => {
    const { state, prisma } = donationStore();
    state.status = 'pending';
    state.collected = 0;
    expect(await changeDonationPayment(prisma, 'd1', 'paid', {}, 'pending', 'DONATION-d1-old')).toBeNull();
    expect(state.collected).toBe(0);
  });

  it('subtracts paid donations when an account is removed', async () => {
    const state = { collected: 5000, deleted: false };
    const tx = {
      order: { count: async () => 0 },
      donation: {
        count: async () => 0,
        groupBy: async () => [{ campaignId: 'c1', _sum: { amount: 5000 } }],
        deleteMany: async () => { state.deleted = true; },
      },
      productReview: { deleteMany: async () => {} },
      supplier: { deleteMany: async () => {} },
      user: { delete: async () => {} },
      conservationCampaign: { update: async ({ data }) => { state.collected -= data.collectedAmount.decrement; } },
    };
    expect(await deleteUserWithDonationAccounting({ $transaction: async (cb) => cb(tx) }, 'u1')).toBe(true);
    expect(state).toEqual({ collected: 0, deleted: true });
  });

  it('refuses account deletion while an order still owns reserved or paid items', async () => {
    const removeDonations = vi.fn();
    const tx = {
      order: { count: async () => 1 },
      donation: { count: async () => 0, deleteMany: removeDonations },
    };
    expect(await deleteUserWithDonationAccounting({ $transaction: async (cb) => cb(tx) }, 'u1')).toBe(false);
    expect(removeDonations).not.toHaveBeenCalled();
  });
});
