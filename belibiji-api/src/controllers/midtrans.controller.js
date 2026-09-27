import prisma from '../config/db.js';
import snap from '../config/snap.js';

export const midtransNotification = async (req, res, next) => {
  try {
    const notification = await snap.transaction.notification(req.body);

    const { order_id, transaction_status, fraud_status, payment_type } = notification;

    console.log('📥 Midtrans Webhook Received:', {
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
      const donationId = order_id.replace('DONATION-', '');

      const donation = await prisma.donation.findUnique({
        where: { donationId },
      });

      if (!donation) {
        console.warn('⚠️ Donation not found:', donationId);
        return res.status(404).json({ message: 'Donation not found' });
      }

      const oldPaymentStatus = donation.paymentStatus;

      const updatedDonation = await prisma.donation.update({
        where: { donationId },
        data: {
          paymentStatus,
          paymentMethod: payment_type,
          ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
        },
      });

      console.log('✅ Donation Updated:', {
        donationId,
        oldStatus: oldPaymentStatus,
        newStatus: paymentStatus,
        amount: donation.amount
      });

      if (paymentStatus === 'paid' && oldPaymentStatus !== 'paid') {
        await prisma.conservationCampaign.update({
          where: { campaignId: donation.campaignId },
          data: {
            collectedAmount: { increment: donation.amount },
          },
        });
        console.log('💰 Campaign Amount Incremented:', donation.campaignId, '+', donation.amount);
      }else if(oldPaymentStatus === 'paid' && paymentStatus !== 'paid'){
        await prisma.conservationCampaign.update({
          where: { campaignId: donation.campaignId},
          data:{
            collectedAmount: {decrement:donation.amount},
          },
        });
        console.log('💰 Campaign Amount Decremented:', donation.campaignId, '-', donation.amount);
      }

    } else if (order_id.startsWith('ORDER-')) {
      const orderId = order_id.replace('ORDER-', '');

      const order = await prisma.order.findUnique({
        where: { orderId },
      });

      if (!order) {
        console.warn('⚠️ Order not found:', orderId);
        return res.status(404).json({ message: 'Order not found' });
      }

      const updatedPayments = await prisma.payment.updateMany({
        where: { orderId },  // ✅ Filter by orderId (foreign key)
        data: {
            paymentStatus,
            paymentMethod: payment_type,
            ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
        },
    });

      console.log('✅ Payments Updated:', {
        orderId,
        newStatus: paymentStatus,
        updatedCount: updatedPayments.count
      });

      if (paymentStatus === 'paid') {
        await prisma.order.update({
          where: { orderId },
          data: { orderStatus: 'processing' },
        });
        console.log('📦 Order Status Changed to Processing:', orderId);
      } else if (['failed', 'cancelled', 'expired'].includes(paymentStatus)) {
        await prisma.order.update({
          where: { orderId },
          data: { orderStatus: 'cancelled' },
        });
        console.log('❌ Order Status Changed to Cancelled:', orderId);
      }

    } else {
      console.error('🚫 Unknown order type:', order_id);
      return res.status(400).json({ message: 'Unknown order type' });
    }

    console.log('✨ Webhook Processing Complete');
    return res.status(200).json({ status: 'OK' });
  } catch (error) {
    console.error('❌ Webhook Error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    next(error);
  }
};

export const midtransRedirectAfterPayment = async (req,res,next)=>{
  const { order_id, transaction_status, status_code } = req.query;

  // Lu bisa tambahin logic tambahan di sini kalo mau (misal console.log)
  console.log(`[Redirect UI] User selesai bayar order: ${order_id}`);

  const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const frontendUrl = `${baseUrl}/order/finish?order_id=${order_id}&transaction_status=${transaction_status}&status_code=${status_code}`;
  return res.redirect(frontendUrl);
}