import prisma from '../config/db.js';
import snap from '../config/snap.js';
import supabase from '../config/supabase.js';
import { sanitizeFileName } from '../middleware/upload.middleware.js';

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
            ...(req.user?.role !== 'ADMIN' && { where: { status: 'active' } }),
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
        const campaign = await prisma.conservationCampaign.findUnique({where:{campaignId}, include: { updates: { orderBy: { publishedAt: 'desc' } } }});
        if(!campaign || (campaign.status !== 'active' && req.user?.role !== 'ADMIN')){
            return res.status(404).json({ message: 'campaign not found' });
        }
        return res.status(200).json({data:campaign})
    }catch(error){
        next(error);
    }
}
export const createConservationCampaign = async (req, res, next) => {
    try {
        const { varietyId, title, description, summary, activityFocus, targetAmount, startDate, endDate, status } = req.body;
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
                summary: summary || null,
                activityFocus: activityFocus || null,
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
        const { title, description, summary, activityFocus, targetAmount, startDate, endDate, status } = req.body;
        if (req.body.collectedAmount !== undefined) {
            return res.status(400).json({ message: 'Collected amount is calculated from paid donations' });
        }
        const imageFile = req.file;
        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        let imageUrl = campaign.image_url;

        // Handle new image upload
        if (imageFile) {
            try {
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
                ...(summary !== undefined && { summary: summary || null }),
                ...(activityFocus !== undefined && { activityFocus: activityFocus || null }),
                ...(targetAmount && { targetAmount: parseFloat(targetAmount) }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(imageUrl && { image_url: imageUrl }),  // ← Add this
                ...(status && { status })
            }
        });

        if (imageFile && campaign.image_url && campaign.image_url !== imageUrl) {
            await deleteImageFromSupabase(campaign.image_url);
        }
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
        await prisma.conservationCampaign.delete({
            where: { campaignId }
        });

        if (campaign.image_url) {
            await deleteImageFromSupabase(campaign.image_url);
        }

        return res.status(200).json({
            message: 'Conservation campaign deleted successfully'
        });
    } catch (error) {
        next(error)
    }
}

export const createDonation = async (req, res, next) => {
    try {
        const { campaignId, amount, message } = req.body;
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
        if (message !== undefined && (typeof message !== 'string' || message.trim().length > 500)) {
            return res.status(400).json({ message: 'Pesan maksimal 500 karakter' });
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

        const donation = await prisma.donation.create({
            data: {
                campaignId,
                userId,
                amount: Math.round(parsedAmount),
                message: message?.trim() || null,
                paymentMethod:'snap',
                paymentStatus:'pending',
            }
        });

        const orderId = `DONATION-${donation.donationId}`;

        const baseUrl = (process.env.BASE_URL || process.env.BASE_URL_NGROK || 'http://localhost:5000').replace(/\/+$/, '');
        const appUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
        // Batasi nama item Snap.
        const itemName = `D - ${campaign.title}`.slice(0, 50).replace(/[\uD800-\uDBFF]$/, '');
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
                    name: itemName,
                }
            ],
            callbacks: {
                finish: `${appUrl}/order/finish`,
                error: `${appUrl}/order/finish`,
                pending: `${appUrl}/order/finish`,
            },
        }

        console.log('🔗 Midtrans Redirect URLs (Donation):', {
            finish_redirect_url: midtransParameter.finish_redirect_url,
            unfinish_redirect_url: midtransParameter.unfinish_redirect_url,
            error_redirect_url: midtransParameter.error_redirect_url,
            notification_url: midtransParameter.notification_url,
        });
        const midtransTransaction = await snap.createTransaction(midtransParameter);

        const updatedDonation = await prisma.donation.update({
            where: { donationId: donation.donationId },
            data: { transactionReference: String(orderId), snapToken: midtransTransaction.token, snapRedirectUrl: midtransTransaction.redirect_url },
        }).catch((error) => {
            console.error('Donation token could not be saved; reconciliation required:', donation.donationId, error.message);
            return donation;
        });

        return res.status(201).json({
            message: 'Donation created successfully',
            data: updatedDonation ,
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

        if (donation.paymentStatus !== 'pending' || !donation.snapToken || Date.now() - new Date(donation.createdAt).getTime() > 86400000) {
            return res.status(409).json({ message: 'Payment cannot be resumed; please create a new donation' });
        }

        return res.json({
            message: 'Got new payment token',
            data: {
                token: donation.snapToken,
                redirect_url: donation.snapRedirectUrl,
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

        if (paymentStatus !== undefined && !['pending', 'paid', 'failed', 'cancelled', 'expired'].includes(paymentStatus)) {
            return res.status(400).json({ message: 'Invalid payment status' });
        }
        const updatedDonation = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT donation_id FROM donations WHERE donation_id = ${donationId} FOR UPDATE`;
        const current = await tx.donation.findUnique({ where: { donationId } });
        if (!current) throw Object.assign(new Error('Donation not found'), { statusCode: 404 });
        const updated = await tx.donation.update({
            where: { donationId },
            data: {
                ...(paymentStatus && { paymentStatus }),
                ...(paymentMethod && { paymentMethod }),
                ...(paymentDate && { paymentDate: new Date(paymentDate) }),
                ...(transactionReference && { transactionReference })
            }
        });

        // Update campaign collected amount if payment status changes to 'paid'
        if (paymentStatus === 'paid' && current.paymentStatus !== 'paid') {
            await tx.conservationCampaign.update({
                where: { campaignId: current.campaignId },
                data: {
                    collectedAmount: {
                        increment: current.amount
                    }
                }
            });
        }
        // Reverse the increment if payment status changes from 'paid' to something else
        else if (paymentStatus !== undefined && current.paymentStatus === 'paid' && paymentStatus !== 'paid') {
            await tx.conservationCampaign.update({
                where: { campaignId: current.campaignId },
                data: {
                    collectedAmount: {
                        decrement: current.amount
                    }
                }
            });
        }
        return updated;
        });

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

        await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT donation_id FROM donations WHERE donation_id = ${donationId} FOR UPDATE`;
        const current = await tx.donation.findUnique({ where: { donationId } });
        if (!current) throw Object.assign(new Error('Donation not found'), { statusCode: 404 });
        if (current.paymentStatus === 'paid') {
            await tx.conservationCampaign.update({
                where: { campaignId: current.campaignId },
                data: {
                    collectedAmount: {
                        decrement: current.amount
                    }
                }
            });
        }

        await tx.donation.delete({
            where: { donationId }
        });
        });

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
      return res.status(400).json({ message: 'Donation has expired, please create a new donation' });
    }

    if (!donation.snapToken) return res.status(409).json({ message: 'Payment token unavailable; please create a new donation' });

    return res.json({
      data: {
        token: donation.snapToken,
        redirect_url: donation.snapRedirectUrl,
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

export const createCampaignUpdate = async (req, res, next) => {
    try {
        const { title, content } = req.body;
        if (typeof title !== 'string' || !title.trim() || title.length > 200 || typeof content !== 'string' || !content.trim() || content.length > 5000) return res.status(400).json({ message: 'Judul dan isi pembaruan wajib diisi' });
        const campaign = await prisma.conservationCampaign.findUnique({ where: { campaignId: req.params.campaignId }, select: { campaignId: true } });
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
        const update = await prisma.campaignUpdate.create({ data: { campaignId: campaign.campaignId, title: title.trim(), content: content.trim() } });
        return res.status(201).json({ data: update });
    } catch (error) { next(error); }
};
