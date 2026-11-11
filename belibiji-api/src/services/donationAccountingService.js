const adjustCollected = (tx, donation, oldStatus, newStatus) => {
  if (oldStatus === newStatus) return Promise.resolve();
  if (oldStatus === 'paid') {
    return tx.conservationCampaign.update({
      where: { campaignId: donation.campaignId },
      data: { collectedAmount: { decrement: donation.amount } },
    });
  }
  if (newStatus === 'paid') {
    return tx.conservationCampaign.update({
      where: { campaignId: donation.campaignId },
      data: { collectedAmount: { increment: donation.amount } },
    });
  }
  return Promise.resolve();
};

export const changeDonationPayment = (prisma, donationId, newStatus, fields = {}, expectedStatus, expectedReference) =>
  prisma.$transaction(async (tx) => {
    const donation = await tx.donation.findUnique({ where: { donationId } });
    if (!donation || (expectedStatus && donation.paymentStatus !== expectedStatus) ||
        (expectedReference && donation.transactionReference !== expectedReference)) return null;
    const changed = await tx.donation.updateMany({
      where: { donationId, paymentStatus: donation.paymentStatus,
        ...(expectedReference && { transactionReference: expectedReference }) },
      data: { ...fields, ...(newStatus !== undefined && { paymentStatus: newStatus }) },
    });
    if (!changed.count) return null;
    await adjustCollected(tx, donation, donation.paymentStatus, newStatus ?? donation.paymentStatus);
    return tx.donation.findUnique({ where: { donationId } });
  });

export const deleteDonationWithAccounting = (prisma, donationId) =>
  prisma.$transaction(async (tx) => {
    const donation = await tx.donation.findUnique({ where: { donationId } });
    if (!donation) return false;
    const deleted = await tx.donation.deleteMany({
      where: { donationId, paymentStatus: { not: 'pending' } },
    });
    if (!deleted.count) return false;
    await adjustCollected(tx, donation, donation.paymentStatus, 'deleted');
    return true;
  });

export const deleteUserWithDonationAccounting = (prisma, userId) =>
  prisma.$transaction(async (tx) => {
    // Orders and active attempts must be resolved before deleting an account;
    // cascades would otherwise erase payments while stock remains reserved.
    const [orders, pendingDonations] = await Promise.all([
      tx.order.count({ where: { customerId: userId } }),
      tx.donation.count({ where: { userId, paymentStatus: 'pending' } }),
    ]);
    if (orders || pendingDonations) return false;

    const paid = await tx.donation.groupBy({
      by: ['campaignId'],
      where: { userId, paymentStatus: 'paid' },
      _sum: { amount: true },
    });
    await tx.productReview.deleteMany({ where: { userId } });
    await tx.donation.deleteMany({ where: { userId } });
    for (const entry of paid) {
      await tx.conservationCampaign.update({
        where: { campaignId: entry.campaignId },
        data: { collectedAmount: { decrement: entry._sum.amount } },
      });
    }
    await tx.supplier.deleteMany({ where: { userId } });
    await tx.user.delete({ where: { userId } });
    return true;
  });
