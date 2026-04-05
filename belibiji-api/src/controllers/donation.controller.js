import prisma from '../config/db.js';
import midtransClient from 'midtrans-client';
import snap from '../config/snap.js';

// const campaignDonationInclude = {
//     donations:{
//         select: {
//             donationId : true,       
//             campaignId : true, 
//             userId : true,
//             amount : true,    
//             paymentStatus : true,
//             paymentMethod : true,
//             paymentDate : true,
//             transactionReference : true,
//         }
//     }
// }

export const getConservationCampaign = async (req,res,next) =>{
    try {
        const campaigns = await prisma.conservationCampaign.findMany({
            orderBy:{title:'asc'}
        });
        return res.status(200).json({data:campaigns})
    } catch (error) {
        next(error)
    }
}

export const getConservationCampaignById = async (req,res,next) => {
    try{
        const {campaignId} = req.params;
        const campaign = await prisma.conservationCampaign.findUnique({where:{campaignId}});
        if(!campaign){
            return res.status(404).json({ message: 'campaign not found' });
        }
        return res.status(200).json({data:campaign})
    }catch(error){
        next(error);
    }
}
export const createConservationCampaign = async (req, res, next) => {
    try {
        const { varietyId, title, description, targetAmount, startDate, endDate, status } = req.body;

        if (!varietyId || !title || !targetAmount || !startDate || !endDate) {
            return res.status(400).json({
                message: 'varietyId, title, targetAmount, startDate, and endDate are required'
            });
        }

        const campaign = await prisma.conservationCampaign.create({
            data: {
                varietyId,
                title,
                description,
                targetAmount: parseFloat(targetAmount),
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                status: status || 'active'
            }
        });

        return res.status(201).json({
            message: 'Conservation campaign created successfully',
            data: campaign
        });
    } catch (error) {
        next(error)
    }
}

export const updateConservationCampaign = async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const { title, description, targetAmount, startDate, endDate, status, collectedAmount } = req.body;

        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        const updatedCampaign = await prisma.conservationCampaign.update({
            where: { campaignId },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(targetAmount && { targetAmount: parseFloat(targetAmount) }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(status && { status }),
                ...(collectedAmount !== undefined && { collectedAmount: parseFloat(collectedAmount) })
            }
        });

        return res.status(200).json({
            message: 'Conservation campaign updated successfully',
            data: updatedCampaign
        });
    } catch (error) {
        next(error)
    }
}

export const deleteConservationCampaign = async (req, res, next) => {
    try {
        const { campaignId } = req.params;

        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        await prisma.conservationCampaign.delete({
            where: { campaignId }
        });

        return res.status(200).json({
            message: 'Conservation campaign deleted successfully'
        });
    } catch (error) {
        next(error)
    }
}

export const createDonation = async (req, res, next) => {
    try {
        const { campaignId, userId, amount} = req.body;

        if (!campaignId || !userId || !amount) {
            return res.status(400).json({
                message: 'campaignId, userId, amount'
            });
        }

        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }
        if(campaign.status !='active'){
            return res.status(404).json({message:'campagin sudah berakhir'})
        }
        const user = await prisma.user.findUnique({
            where:{userId},
        });

        const donation = await prisma.donation.create({
            data: {
                campaignId,
                userId,
                amount: parseFloat(amount),
                paymentMethod:'snap',
                paymentStatus:'pending',
            }
        });

        const orderId = donation.donationId;

        const midtransParameter = {
            transaction_details: {
                order_id : orderId,
                gross_amount :parseFloat(amount),
            },
            customer_details:{
                first_name: user?.name || 'Donatur',
                email: user?.email || '',
                phone: user?.phone || '',
            },
            item_details:[
                {
                    id: campaignId,
                    price: parseFloat(amount),
                    quantity: 1,
                    name: `Donasi - ${campaign.title}`,
                }
            ],
        }
        const midtransTransaction = await snap.createTransaction(midtransParameter);

        await prisma.donation.update({
            where: { donationId: donation.donationId },
            data: { transactionReference: String(orderId) },
        }); 

        return res.status(201).json({
            message: 'Donation created successfully',
            data: {
                donation,
                payment: {
                token: midtransTransaction.token,
                redirect_url: midtransTransaction.redirect_url,
                },
            },
        });
    } catch (error) {
        next(error)
    }
}

export const getDonations = async (req, res, next) => {
    try {
        const { campaignId, userId } = req.query;

        const donations = await prisma.donation.findMany({
            where: {
                ...(campaignId && { campaignId }),
                ...(userId && { userId }),
            },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json({ data: donations });
    } catch (error) {
        next(error)
    }
}

export const getDonationById = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const userId = req.user?.userId;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }
        // Hanya user yang donasi atau admin yang bisa akses
        if (donation.userId !== userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden: You can only access your own donation' });
        }

        return res.status(200).json({ data: donation });
    } catch (error) {
        next(error)
    }
}

export const updateDonation = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const { paymentStatus, paymentMethod, paymentDate, transactionReference } = req.body;
        const userId = req.user?.userId;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        // User can only update their own donations (unless admin)
        if (userId !== donation.userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden: You can only update your own donations' });
        }

        const oldPaymentStatus = donation.paymentStatus;
        
        const updatedDonation = await prisma.donation.update({
            where: { donationId },
            data: {
                ...(paymentStatus && { paymentStatus }),
                ...(paymentMethod && { paymentMethod }),
                ...(paymentDate && { paymentDate: new Date(paymentDate) }),
                ...(transactionReference && { transactionReference })
            }
        });

        // Update campaign collected amount if payment status changes to 'paid'
        if (paymentStatus === 'paid' && oldPaymentStatus !== 'paid') {
            await prisma.conservationCampaign.update({
                where: { campaignId: donation.campaignId },
                data: {
                    collectedAmount: {
                        increment: donation.amount
                    }
                }
            });
        }
        // Reverse the increment if payment status changes from 'paid' to something else
        else if (oldPaymentStatus === 'paid' && paymentStatus !== 'paid') {
            await prisma.conservationCampaign.update({
                where: { campaignId: donation.campaignId },
                data: {
                    collectedAmount: {
                        decrement: donation.amount
                    }
                }
            });
        }

        return res.status(200).json({
            message: 'Donation updated successfully',
            data: updatedDonation
        });
    } catch (error) {
        next(error)
    }
}

export const deleteDonation = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const userId = req.user?.userId;
        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        // Hanya user yang donasi atau admin yang bisa akses
        if (donation.userId !== userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden: You can only access your own donation' });
        }

        // If donation was paid, decrement campaign's collected amount
        if (donation.paymentStatus === 'paid') {
            await prisma.conservationCampaign.update({
                where: { campaignId: donation.campaignId },
                data: {
                    collectedAmount: {
                        decrement: donation.amount
                    }
                }
            });
        }

        await prisma.donation.delete({
            where: { donationId }
        });

        return res.status(200).json({
            message: 'Donation deleted successfully'
        });
    } catch (error) {
        next(error)
    }
}

export const midtransNotification = async (req, res, next) => {
  try {
    const notification = await snap.transaction.notification(req.body);

    const { order_id, transaction_status, fraud_status, payment_type } = notification;

    let paymentStatus = 'pending';

    if (transaction_status === 'capture' && fraud_status === 'accept') {
      paymentStatus = 'paid';
    } else if (transaction_status === 'settlement') {
      paymentStatus = 'paid';
    } else if (['cancel', 'deny', 'expire'].includes(transaction_status)) {
      paymentStatus = 'failed';
    }

    const donation = await prisma.donation.findUnique({
      where: { donationId: order_id },
    });

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    const oldPaymentStatus = donation.paymentStatus;

    await prisma.donation.update({
      where: { donationId: order_id },
      data: {
        paymentStatus,
        paymentMethod: payment_type,
        ...(paymentStatus === 'paid' && { paymentDate: new Date() }),
      },
    });

    if (paymentStatus === 'paid' && oldPaymentStatus !== 'paid') {
      await prisma.conservationCampaign.update({
        where: { campaignId: donation.campaignId },
        data: {
          collectedAmount: { increment: donation.amount },
        },
      });
    }

    return res.status(200).json({ status: 'OK' });
  } catch (error) {
    next(error);
  }
};

export const getPaymentToken = async (req, res, next) => {
  try {
    const { donationId } = req.params;
    const userId = req.user?.userId;

    const donation = await prisma.donation.findUnique({
      where: { donationId },
    });

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Hanya user yang donasi atau admin yang bisa akses
    if (donation.userId !== userId && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden: You can only access your own donation' });
    }

    if (donation.paymentStatus !== 'pending') {
      return res.status(400).json({ message: `Donation is already ${donation.paymentStatus}` });
    }

    const createdAt = new Date(donation.createdAt);
    const now = new Date();
    const diffHours = (now - createdAt) / (1000 * 60 * 60);

    if (diffHours > 24) {
      await prisma.donation.update({
        where: { donationId },
        data: { paymentStatus: 'expired' },
      });
      return res.status(400).json({ message: 'Donation has expired, please create a new donation' });
    }

    const midtransTransaction = await snap.createTransaction({
      transaction_details: {
        order_id: donation.transactionReference,
        gross_amount: donation.amount,
      },
    });

    return res.json({
      data: {
        token: midtransTransaction.token,
        redirect_url: midtransTransaction.redirect_url,
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDonationSummary = async (req, res, next) => {
    try {
        const summary = await prisma.conservationCampaign.findMany({
            select: {
                campaignId: true,
                title: true,
                targetAmount: true,
                collectedAmount: true,
                _count: {
                    select: { donations: true }
                },
            }
        });

        return res.status(200).json({ data: summary });
    } catch (error) {
        next(error)
    }
}

export const getDonationStats = async (req, res, next) => {
    try {
        const [total, paid, pending, failed, expired, totalAmount] = await Promise.all([
            prisma.donation.count(),
            prisma.donation.count({ where: { paymentStatus: 'paid' } }),
            prisma.donation.count({ where: { paymentStatus: 'pending' } }),
            prisma.donation.count({ where: { paymentStatus: 'failed' } }),
            prisma.donation.count({ where: { paymentStatus: 'expired' } }),
            prisma.donation.aggregate({
                where: { paymentStatus: 'paid' },
                _sum: { amount: true }
            })
        ]);

        return res.status(200).json({
            data: {
                total,
                byStatus: { paid, pending, failed, expired },
                totalAmountCollected: totalAmount._sum.amount || 0,
            }
        });
    } catch (error) {
        next(error)
    }
}