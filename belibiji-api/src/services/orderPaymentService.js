// Payment is the single guard for stock reservation transitions. Every caller
// must use the same transaction so a webhook and a cancellation cannot both win.
export const cancelPendingOrder = (prisma, orderId, paymentStatus = 'cancelled') =>
  prisma.$transaction(async (tx) => {
    const changed = await tx.payment.updateMany({
      where: { orderId, paymentStatus: 'pending' },
      data: { paymentStatus },
    });
    if (!changed.count) return false;

    const cancelled = await tx.order.updateMany({
      where: { orderId, orderStatus: { not: 'cancelled' } },
      data: { orderStatus: 'cancelled' },
    });
    if (!cancelled.count) throw new Error('Order was already cancelled while payment was pending');

    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const item of items) {
      await tx.product.update({
        where: { productId: item.productId },
        data: { quantity: { increment: item.quantity } },
      });
    }
    return true;
  });

export const applyOrderPaymentNotification = (prisma, orderId, paymentStatus, paymentMethod) => {
  if (['failed', 'expired', 'cancelled'].includes(paymentStatus)) {
    return cancelPendingOrder(prisma, orderId, paymentStatus);
  }
  if (paymentStatus !== 'paid') return Promise.resolve(false);

  return prisma.$transaction(async (tx) => {
    const changed = await tx.payment.updateMany({
      where: { orderId, paymentStatus: 'pending' },
      data: { paymentStatus: 'paid', paymentMethod, paymentDate: new Date() },
    });
    if (!changed.count) return false;
    const updated = await tx.order.updateMany({
      where: { orderId, orderStatus: { not: 'cancelled' } },
      data: { orderStatus: 'processing' },
    });
    if (!updated.count) throw new Error('Order was cancelled while payment was pending');
    return true;
  });
};
