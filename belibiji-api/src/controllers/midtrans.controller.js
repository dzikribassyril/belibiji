import prisma from '../config/db.js';
import snap from '../config/snap.js';

export const midtransNotification = async (req, res, next) => {
  try {
    const notification = await snap.transaction.notification(req.body);

    const {
      order_id,
      transaction_status,
      fraud_status,
      payment_type,
      gross_amount,
    } = notification;

    console.log('Midtrans Webhook Received:', {
      order_id,
      transaction_status,
      fraud_status,
      payment_type,
      timestamp: new Date().toISOString()
    });

    let paymentStatus = 'pending';

    // 1. Updated Mapping: Separated 'expired' into its own distinct status
    if (transaction_status === 'capture' && fraud_status === 'accept') {
      paymentStatus = 'paid';
    } else if (transaction_status === 'settlement') {
      paymentStatus = 'paid';
    } else if (transaction_status === 'deny') {
      paymentStatus = 'failed';
    } else if (['cancel', 'cancelled'].includes(transaction_status)) {
      paymentStatus = 'cancelled';
    } else if (['expire', 'expired'].includes(transaction_status)) {
      paymentStatus = 'expired';
    }

    // Bedakan berdasarkan prefix
    if (order_id.startsWith('DONATION-')) {
      const donationId = order_id.replace('DONATION-', '');

      const donation = await prisma.donation.findUnique({
        where: { donationId },
      });

      if (!donation) {
        console.warn('Donation not found:', donationId);
        return res.status(404).json({ message: 'Donation not found' });
      }

      // Verifikasi nominal donasi
      if (gross_amount !== undefined) {
        const notifiedAmount = Math.round(parseFloat(gross_amount));
        const recordedAmount = Math.round(parseFloat(donation.amount));
        if (Number.isFinite(notifiedAmount) && notifiedAmount !== recordedAmount) {
          console.error('Donation amount mismatch:', { notifiedAmount, recordedAmount, donationId });
          return res.status(400).json({ message: 'Amount mismatch' });
        }
      }

      const oldPaymentStatus = donation.paymentStatus;

      // GUARD: jangan "menghidupkan" donasi yang sudah terminal atau sudah dicancel.
      if (oldPaymentStatus !== 'pending') {
        console.log('Donation skipped (terminal/cancelled status):', {
          donationId,
          oldPaymentStatus,
          newStatusAttempt: paymentStatus,
        });
        return res.status(200).json({ status: 'OK' });
      }

      // Transaksi atomik: update donasi + increment collectedAmount bersamaan
      await prisma.$transaction(async (tx) => {
        const updatedDonation = await tx.donation.updateMany({
          where: { donationId, paymentStatus: 'pending' },
          data: {
            paymentStatus,
            paymentMethod: payment_type,
            ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
          },
        });

        // Concurrent notifications may both have read pending before this
        // transaction. Only the request that wins this update adjusts totals.
        if (updatedDonation.count === 0) return;

        if (paymentStatus === 'paid' && oldPaymentStatus !== 'paid') {
          await tx.conservationCampaign.update({
            where: { campaignId: donation.campaignId },
            data: {
              collectedAmount: { increment: donation.amount },
            },
          });
          console.log('Campaign Amount Incremented:', donation.campaignId, '+', donation.amount);
        } else if (oldPaymentStatus === 'paid' && paymentStatus !== 'paid') {
          await tx.conservationCampaign.update({
            where: { campaignId: donation.campaignId },
            data: {
              collectedAmount: { decrement: donation.amount },
            },
          });
          console.log('Campaign Amount Decremented:', donation.campaignId, '-', donation.amount);
        }

        console.log('Donation Updated:', {
          donationId,
          oldStatus: oldPaymentStatus,
          newStatus: paymentStatus,
          amount: donation.amount,
        });
      });

    } else if (order_id.startsWith('ORDER-')) {
      const orderId = order_id.replace('ORDER-', '');

      const order = await prisma.order.findUnique({
        where: { orderId },
        include: { orderItems: true, payment: true },
      });

      if (!order) {
        console.warn('Order not found:', orderId);
        return res.status(404).json({ message: 'Order not found' });
      }

      // Verifikasi nominal order
      if (gross_amount !== undefined) {
        const notifiedAmount = Math.round(parseFloat(gross_amount));
        const recordedAmount = Math.round(parseFloat(order.totalPrice));
        if (Number.isFinite(notifiedAmount) && notifiedAmount !== recordedAmount) {
          console.error('Order amount mismatch:', { notifiedAmount, recordedAmount, orderId });
          return res.status(400).json({ message: 'Amount mismatch' });
        }
      }

      const oldPaymentStatus = order.payment?.paymentStatus;
      const oldOrderStatus = order.orderStatus;

      // GUARD: jangan menghidupkan order yang sudah dicancel/dibayar sebelumnya.
      if (
        oldOrderStatus === 'cancelled' ||
        (oldPaymentStatus && oldPaymentStatus !== 'pending')
      ) {
        // Kecuali transisi dari failed/expired via retry potongan pembayaran yang sah
        const retryable = ['failed', 'expired'].includes(oldPaymentStatus) && paymentStatus === 'paid' && oldOrderStatus !== 'cancelled';
        if (!retryable) {
          console.log('Order skipped (terminal/cancelled status):', {
            orderId,
            oldPaymentStatus,
            oldOrderStatus,
            newStatusAttempt: paymentStatus,
          });
          return res.status(200).json({ status: 'OK' });
        }
      }

      // Kembalikan stok bila pembayaran gagal/expired/cancelled (satu kali saja)
      const shouldRestoreStock = ['failed', 'cancelled', 'expired'].includes(paymentStatus);

      // Transaksi atomik: payment + order status + stok bersamaan
      await prisma.$transaction(async (tx) => {
        const updatedPayments = await tx.payment.updateMany({
          where: { orderId, paymentStatus: { in: shouldRestoreStock ? ['pending'] : ['pending', 'failed', 'expired'] } },
          data: {
            paymentStatus,
            paymentMethod: payment_type,
            ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
          },
        });

        console.log('Payments Updated:', {
          orderId,
          newStatus: paymentStatus,
          updatedCount: updatedPayments.count
        });

        if (paymentStatus === 'paid' && updatedPayments.count > 0) {
          await tx.order.update({
            where: { orderId },
            data: { orderStatus: 'processing' },
          });
          console.log('Order Status Changed to Processing:', orderId);
        } else if (shouldRestoreStock && updatedPayments.count > 0) {
          const cancelledOrder = await tx.order.updateMany({
            where: { orderId, orderStatus: { not: 'cancelled' } },
            data: { orderStatus: 'cancelled' },
          });
          if (cancelledOrder.count > 0) {
            for (const item of order.orderItems) {
              await tx.product.update({
                where: { productId: item.productId },
                data: { quantity: { increment: item.quantity } },
              });
            }
          }
          console.log('Order Status Changed to Cancelled (stock restored):', orderId);
        }
      });

    } else {
      console.error('Unknown order type:', order_id);
      return res.status(400).json({ message: 'Unknown order type' });
    }

    console.log('Webhook Processing Complete');
    return res.status(200).json({ status: 'OK' });
  } catch (error) {
    console.error('Webhook Error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    next(error);
  }
};

export const midtransRedirectAfterPayment = async (req,res,next)=>{
  const { order_id, transaction_status, status_code } = req.query;

  console.log(`[Redirect UI] User selesai bayar order: ${order_id}`);

  const baseUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, '');
  const frontendUrl = `${baseUrl}/order/finish?order_id=${order_id}&transaction_status=${transaction_status}&status_code=${status_code}`;
  return res.redirect(frontendUrl);
}
