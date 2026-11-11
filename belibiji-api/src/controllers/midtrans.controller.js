import prisma from '../config/db.js';
import snap from '../config/snap.js';
import { applyOrderPaymentNotification } from '../services/orderPaymentService.js';
import { changeDonationPayment } from '../services/donationAccountingService.js';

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
    } else if (['cancelled', 'deny'].includes(transaction_status)) {
      paymentStatus = 'failed';
    } else if (transaction_status === 'expired') {
      paymentStatus = 'expired';
    }

    // Bedakan berdasarkan prefix
    if (order_id.startsWith('DONATION-')) {
      const donation = await prisma.donation.findFirst({
        where: { transactionReference: order_id },
      });

      if (!donation) {
        // An old attempt or a deleted donation must not alter campaign totals.
        console.warn('Donation attempt not found:', order_id);
        return res.status(200).json({ status: 'OK' });
      }
      const { donationId } = donation;

      // Verifikasi nominal donasi
      if (gross_amount !== undefined) {
        const notifiedAmount = Math.round(parseFloat(gross_amount));
        const recordedAmount = Math.round(parseFloat(donation.amount));
        if (Number.isFinite(notifiedAmount) && notifiedAmount !== recordedAmount) {
          console.error('Donation amount mismatch:', { notifiedAmount, recordedAmount, donationId });
          return res.status(400).json({ message: 'Amount mismatch' });
        }
      }

      // Only a pending donation can transition via a notification. An atomic
      // conditional update makes duplicate/concurrent notifications idempotent.
      if (donation.paymentStatus === 'pending' && paymentStatus !== 'pending') {
        await changeDonationPayment(prisma, donationId, paymentStatus, {
          paymentMethod: payment_type,
          ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
        }, 'pending', order_id);
      }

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

      const changed = await applyOrderPaymentNotification(prisma, orderId, paymentStatus, payment_type);
      console.log('Order payment notification:', { orderId, paymentStatus, changed });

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

  const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const frontendUrl = `${baseUrl}/order/finish?order_id=${order_id}&transaction_status=${transaction_status}&status_code=${status_code}`;
  return res.redirect(frontendUrl);
}
