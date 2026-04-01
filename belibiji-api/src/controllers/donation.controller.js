import prisma from '../config/db.js';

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

export const getDonationsAll = async(req,res,next)=>{
    try {
        const donations = await prisma.donation.findMany({})
        return res.status(200).json({data:donations})
    } catch (error) {
        next(error)
    }
}

export const createDonation = async (req, res, next) => {
    try {
        const { campaignId, userId, amount, paymentMethod, paymentStatus, paymentDate, transactionReference } = req.body;

        if (!campaignId || !userId || !amount || !paymentMethod || !paymentStatus) {
            return res.status(400).json({
                message: 'campaignId, userId, amount, paymentMethod, and paymentStatus are required'
            });
        }

        const campaign = await prisma.conservationCampaign.findUnique({
            where: { campaignId }
        });

        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        const donation = await prisma.donation.create({
            data: {
                campaignId,
                userId,
                amount: parseFloat(amount),
                paymentMethod,
                paymentStatus,
                ...(paymentDate && { paymentDate: new Date(paymentDate) }),
                ...(transactionReference && { transactionReference })
            }
        });

        // Update campaign collected amount if payment is successful
        if (paymentStatus === 'paid') {
            await prisma.conservationCampaign.update({
                where: { campaignId },
                data: {
                    collectedAmount: {
                        increment: parseFloat(amount)
                    }
                }
            });
        }

        return res.status(201).json({
            message: 'Donation created successfully',
            data: donation
        });
    } catch (error) {
        next(error)
    }
}

export const getDonations = async (req, res, next) => {
    try {
        const { campaignId } = req.query;

        let donations;
        if (campaignId) {
            donations = await prisma.donation.findMany({
                where: { campaignId },
                orderBy: { createdAt: 'desc' }
            });
        } else {
            donations = await prisma.donation.findMany({
                orderBy: { createdAt: 'desc' }
            });
        }

        return res.status(200).json({ data: donations });
    } catch (error) {
        next(error)
    }
}

export const getDonationById = async (req, res, next) => {
    try {
        const { donationId } = req.params;

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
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

        const donation = await prisma.donation.findUnique({
            where: { donationId }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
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

