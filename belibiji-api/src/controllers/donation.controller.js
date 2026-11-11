import prisma from '../config/db.js';
import { randomUUID } from 'node:crypto';
import snap from '../config/snap.js';
import supabase from '../config/supabase.js';
import { sanitizeFileName } from '../middleware/upload.middleware.js';
import { changeDonationPayment, deleteDonationWithAccounting } from '../services/donationAccountingService.js';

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

const extractFilePathFromUrl = (url) => {
    const storagePath = `/storage/v1/object/public/gambar_donation/`;
    const index = url.indexOf(storagePath);
    if (index !== -1) {
        return url.substring(index + storagePath.length);
    }
    return null;
};

const deleteImageFromSupabase = async (imageUrl) => {
    if (!imageUrl) return;
    try {
        const filePath = extractFilePathFromUrl(imageUrl);
        if (filePath) {
            await supabase.storage.from('gambar_donation').remove([filePath]);
        }
    } catch (error) {
        console.error('Error deleting image:', error);
        // Don't throw error, just log it
    }
};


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
        const imageFile = req.file;

        if (!varietyId || !title || !targetAmount || !startDate || !endDate) {
            return res.status(400).json({
                message: 'varietyId, title, targetAmount, startDate, and endDate are required'
            });
        }

        if (parseFloat(targetAmount) <= 0) {
            return res.status(400).json({
                message: 'Target amount must be greater than 0'
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (end < start) {
            return res.status(400).json({
                message: 'End date cannot be earlier than start date'
            });
        }

        let uploadImageUrl = null;

        if (imageFile) {
			try {
				const fileName = `donation/${sanitizeFileName(imageFile.originalname)}`;
				const { data, error } = await supabase.storage
				.from('gambar_donation') // Your bucket name
				.upload(fileName, imageFile.buffer, {
					cacheControl: '3600',
					upsert: false,
				});

				if (error) {
				return res.status(400).json({ message: `Image upload failed: ${error.message}` });
				}

				// Get public URL
				const { data: urlData } = supabase.storage.from('gambar_donation').getPublicUrl(fileName);

				uploadImageUrl = urlData.publicUrl;
			} catch (uploadError) {
				return res.status(400).json({ message: `Image upload error: ${uploadError.message}` });
			}
        }

        const campaign = await prisma.conservationCampaign.create({
            data: {
                varietyId,
                title,
                description,
                targetAmount: parseFloat(targetAmount),
                startDate: new Date(startDate),
                image_url: uploadImageUrl,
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
        const { title, description, targetAmount, startDate, endDate, status } = req.body;
        const imageFile = req.file;
        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        let imageUrl = campaign.imageUrl; // Keep existing image by default

        // Handle new image upload
        if (imageFile) {
            try {
                // Delete old image if it exists
                if (campaign.imageUrl) {
                    await deleteImageFromSupabase(campaign.imageUrl);
                }

                // Upload new image
                const fileName = `donation/${sanitizeFileName(imageFile.originalname)}`;
                const { data, error } = await supabase.storage
                    .from('gambar_donation')
                    .upload(fileName, imageFile.buffer, {
                        cacheControl: '3600',
                        upsert: false,
                    });

                if (error) {
                    return res.status(400).json({ message: `Image upload failed: ${error.message}` });
                }

                // Get public URL
                const { data: urlData } = supabase.storage
                    .from('gambar_donation')
                    .getPublicUrl(fileName);

                imageUrl = urlData.publicUrl;
            } catch (uploadError) {
                return res.status(400).json({ message: `Image upload error: ${uploadError.message}` });
            }
        }


        const updatedCampaign = await prisma.conservationCampaign.update({
            where: { campaignId },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(targetAmount && { targetAmount: parseFloat(targetAmount) }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(imageUrl && { image_url: imageUrl }),  // ← Add this
                ...(status && { status })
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
        if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden' });
        }
        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }
        if (campaign.imageUrl) {
            await deleteImageFromSupabase(campaign.imageUrl);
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
        const { campaignId, amount} = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }

        const parsedAmount = Number(amount);
        if (!campaignId || amount === undefined || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({
                message: 'campaignId and a positive numeric amount are required'
            });
        }
        if (parsedAmount > 1000000000) {
            return res.status(400).json({ message: 'amount is too large' });
        }

        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }
        if(campaign.status !='active'){
            return res.status(409).json({message:'campagin sudah berakhir'})
        }
        const user = await prisma.user.findUnique({
            where:{userId},
        });

        const donationId = randomUUID();
        const orderId = `DONATION-${donationId}`;
        const donation = await prisma.donation.create({
            data: {
                donationId,
                campaignId,
                userId,
                amount: Math.round(parsedAmount),
                paymentMethod:'snap',
                paymentStatus:'pending',
                transactionReference: orderId,
            }
        });

        const baseUrl = process.env.BASE_URL || process.env.BASE_URL_NGROK || 'http://localhost:5000';
        const appUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const midtransParameter = {
            transaction_details: {
                order_id : orderId,
                gross_amount : Math.round(parsedAmount),
            },
            customer_details:{
                first_name: user?.name || 'Donatur',
                email: user?.email || '',
                phone: user?.phone || '',
            },
            notification_url: `${baseUrl}/api/v1/midtrans/notification`,
            finish_redirect_url: `${appUrl}/campaign/${campaignId}?status=success&donationId=${donation.donationId}`,
            unfinish_redirect_url: `${appUrl}/campaign/${campaignId}?status=pending&donationId=${donation.donationId}`,
            error_redirect_url: `${appUrl}/campaign/${campaignId}?status=error&donationId=${donation.donationId}`,
            item_details:[
                {
                    id: campaignId,
                    price: Math.round(parsedAmount),
                    quantity: 1,
                    name: `Donasi - ${campaign.title}`,
                }
            ],
        }

        console.log('🔗 Midtrans Redirect URLs (Donation):', {
            finish_redirect_url: midtransParameter.finish_redirect_url,
            unfinish_redirect_url: midtransParameter.unfinish_redirect_url,
            error_redirect_url: midtransParameter.error_redirect_url,
            notification_url: midtransParameter.notification_url,
        });
        let midtransTransaction;
        try {
            midtransTransaction = await snap.createTransaction(midtransParameter);
        } catch (snapError) {
            await changeDonationPayment(prisma, donation.donationId, 'failed', {}, 'pending');
            throw snapError;
        }

        return res.status(201).json({
            message: 'Donation created successfully',
            data: donation,
            payment: {
                token: midtransTransaction.token,
                redirect_url: midtransTransaction.redirect_url,
            },
        });
    } catch (error) {
        next(error)
    }
}

export const getDonations = async (req, res, next) => {
    try {
        const { campaignId, userId } = req.query;
        if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden: You can only access your own donation' });
        }
        const donations = await prisma.donation.findMany({
            where: {
                ...(campaignId && { campaignId }),
                ...(userId && { userId }),
            },
            include: {
                user: { select: { name: true, email: true } },
                campaign: { select: { title: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json({ data: donations });
    } catch (error) {
        next(error)
    }
}

export const getUserDonations = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const donations = await prisma.donation.findMany({
            where: { userId },
            include: {
                campaign: {
                    select: {
                        campaignId: true,
                        title: true,
                        image_url: true
                    }
                }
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

export const cancelDonation = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const userId = req.user?.userId;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        if (donation.userId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        // Only allow cancelling pending donations
        if (donation.paymentStatus !== 'pending') {
            return res.status(400).json({
                message: `Cannot cancel donation with status: ${donation.paymentStatus}`
            });
        }

        // Atomic guard: hanya cancel jika masih pending (mencegah race dengan webhook)
        const cancelled = await prisma.donation.updateMany({
            where: { donationId, paymentStatus: 'pending' },
            data: { paymentStatus: 'cancelled' }
        });
        if (cancelled.count === 0) {
            const conflictError = new Error('Donation is already processed and cannot be cancelled');
            conflictError.statusCode = 409;
            throw conflictError;
        }

        // Batalkan transaksi di sisi Midtrans (best-effort; webhook punya guard status)
        try {
            await snap.transaction.cancel(donation.transactionReference || `DONATION-${donationId}`);
        } catch (snapError) {
            console.warn('Failed to cancel Midtrans transaction:', snapError.message || snapError);
        }

        const cancelledDonation = await prisma.donation.findUnique({
            where: { donationId }
        });

        return res.status(200).json({
            message: 'Donation cancelled successfully',
            data: cancelledDonation
        });
    } catch (error) {
        next(error);
    }
}

export const retryDonationPayment = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const userId = req.user?.userId;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        if (donation.userId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        // A pending donation already has a payment attempt; don't replace it.
        if (!['expired', 'failed'].includes(donation.paymentStatus)) {
            return res.status(400).json({ 
                message: `Cannot retry donation with status: ${donation.paymentStatus}` 
            });
        }

        // Check if expired donation is within reasonable retry window (e.g., 30 days)
        if (donation.paymentStatus === 'expired') {
            const createdAt = new Date(donation.createdAt);
            const now = new Date();
            const diffDays = (now - createdAt) / (1000 * 60 * 60 * 24);
            if (diffDays > 30) {
                return res.status(400).json({ 
                    message: 'Donation retry window expired (30 days)' 
                });
            }
        }

        const reference = `DONATION-${donationId}-${randomUUID()}`;
        const pending = await changeDonationPayment(prisma, donationId, 'pending', {
            transactionReference: reference,
        }, donation.paymentStatus);
        if (!pending) return res.status(409).json({ message: 'Donation status has changed' });

        let midtransTransaction;
        try {
            midtransTransaction = await snap.createTransaction({
                transaction_details: {
                    order_id: reference,
                    gross_amount: Math.round(Number(donation.amount)),
                },
            });
        } catch (snapError) {
            // Only revert our own attempt; a successful webhook may have won.
            await prisma.donation.updateMany({
                where: { donationId, paymentStatus: 'pending', transactionReference: reference },
                data: { paymentStatus: donation.paymentStatus, transactionReference: donation.transactionReference },
            });
            throw snapError;
        }

        return res.json({
            message: 'Got new payment token',
            data: {
                token: midtransTransaction.token,
                redirect_url: midtransTransaction.redirect_url,
            }
        });
    } catch (error) {
        next(error);
    }
}

export const updateDonation = async (req, res, next) => {
    try {
        const { donationId } = req.params;
        const {amount, paymentStatus, paymentMethod, paymentDate, transactionReference } = req.body;
        const userId = req.user?.userId;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        // User can only update their own donations (unless admin)
        if (req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden: You can only update your own donations' });
        }

        const allowedStatuses = ['pending', 'paid', 'failed', 'cancelled', 'expired'];
        if (paymentStatus !== undefined && !allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({ message: 'Invalid payment status' });
        }
        if (paymentDate && Number.isNaN(new Date(paymentDate).getTime())) {
            return res.status(400).json({ message: 'Invalid payment date' });
        }
        const updatedDonation = await changeDonationPayment(prisma, donationId, paymentStatus, {
            ...(paymentMethod !== undefined && { paymentMethod }),
            ...(paymentDate !== undefined && { paymentDate: new Date(paymentDate) }),
            ...(transactionReference !== undefined && { transactionReference }),
        });
        if (!updatedDonation) return res.status(409).json({ message: 'Donation changed; retry the update' });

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
        if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden: You can only access your own donation' });
        }

        if (donation.paymentStatus === 'pending') {
            return res.status(409).json({ message: 'Cancel the pending donation before deleting it' });
        }
        if (!await deleteDonationWithAccounting(prisma, donationId)) {
            return res.status(409).json({ message: 'Donation status has changed' });
        }

        return res.status(200).json({
            message: 'Donation deleted successfully'
        });
    } catch (error) {
        next(error)
    }
}

export const getDonationPaymentToken = async (req, res, next) => {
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
      const expired = await changeDonationPayment(prisma, donationId, 'expired', {}, 'pending');
      if (!expired) return res.status(409).json({ message: 'Donation payment status has changed' });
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
