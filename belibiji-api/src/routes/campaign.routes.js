import { Router } from "express";
import {
	createConservationCampaign,
	deleteConservationCampaign,
	getConservationCampaign,
	getConservationCampaignById,
	updateConservationCampaign,
	createDonation,
	getDonations,
	getDonationById,
	getDonationsAll,
	updateDonation,
	deleteDonation,
	midtransNotification,
} from "../controllers/donation.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const campaignRoute = Router();

/**
 * @swagger
 * /api/v1/campaign/conservations:
 *   get:
 *     tags: [Conservation Campaigns]
 *     summary: Get all conservation campaigns
 *     responses:
 *       200:
 *         description: List of conservation campaigns
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CampaignListResponse'
 *   post:
 *     tags: [Conservation Campaigns]
 *     summary: Create a new conservation campaign (admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCampaignRequest'
 *     responses:
 *       201:
 *         description: Campaign created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageCampaignResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.get('/conservations', getConservationCampaign);
campaignRoute.post('/conservations', authenticate, authorizeAdmin, createConservationCampaign);

/**
 * @swagger
 * /api/v1/campaign/conservations/{campaignId}:
 *   get:
 *     tags: [Conservation Campaigns]
 *     summary: Get conservation campaign by ID
 *     parameters:
 *      - $ref: '#/components/parameters/ConservationCampaignIdParam'
 *     responses:
 *       200:
 *         description: Campaign detail retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CampaignResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   patch:
 *     tags: [Conservation Campaigns]
 *     summary: Update conservation campaign (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - $ref: '#/components/parameters/ConservationCampaignIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCampaignRequest'
 *     responses:
 *       200:
 *         description: Campaign updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageCampaignResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   /api/v1/campaign/conservations/{campaignId}:
 *   delete:
 *     tags: [Conservation Campaigns]
 *     summary: Delete conservation campaign (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - $ref: '#/components/parameters/ConservationCampaignIdParam'
 *     responses:
 *       200:
 *         description: Campaign deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.get('/conservations/:campaignId', getConservationCampaignById);
campaignRoute.patch('/conservations/:campaignId', authenticate, authorizeAdmin, updateConservationCampaign);
campaignRoute.delete('/conservations/:campaignId', authenticate, authorizeAdmin, deleteConservationCampaign);

/**
 * @swagger
 * /api/v1/admin/campaign/donations:
 *   get:
 *     tags: [Donations]
 *     summary: Get all donations, literally all
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of donations
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DonationListResponse'
 */
campaignRoute.get('/admin/donations', authenticate, authorizeAdmin, getDonationsAll);

/**
 * @swagger
 * /api/v1/campaign/donations:
 *  post:
 *    tags: [Donations]
 *    summary: Create a new donation to a campaign
 *    security:
 *      - bearerAuth: []
 *    requestBody:
 *      required: true
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/CreateDonationRequest'
 *    responses:
 *      201:
 *        description: Donation created successfully
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/DonationResponse'
 *      400:
 *        $ref: '#/components/responses/BadRequest'
 *      404:
 *        $ref: '#/components/responses/NotFound'
 *      401:
 *        $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.post('/donations', authenticate, createDonation);

/**
 * @swagger
 * /api/v1/campaign/:campaignId/donations:
 *   get:
 *     tags: [Donations]
 *     summary: Get donations (filtered by campaign if query param provided)
 *     parameters:
 *       - in: query
 *         name: campaignId
 *         schema:
 *           type: string
 *         description: Filter donations by campaign ID
 *     responses:
 *       200:
 *         description: List of donations
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DonationListResponse'
 */
campaignRoute.get('/:campaignId/donations', authenticate, authorizeAdmin,getDonations);

/**
 * @swagger
 * /api/v1/campaign/donations/{donationId}:
 *   get:
 *     tags: [Donations]
 *     summary: Get donation by ID
 *     parameters:
 *       - $ref: '#/components/parameters/DonationIdParam'
 *     responses:
 *       200:
 *         description: Donation details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DonationResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   patch:
 *     tags: [Donations]
 *     summary: Update donation (user can update their own, admin can update any)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/DonationIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDonationRequest'
 *     responses:
 *       200:
 *         description: Donation updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DonationResponse'
 *       403:
 *         description: Forbidden - cannot update other user's donations
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   delete:
 *     tags: [Donations]
 *     summary: Delete donation (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/DonationIdParam'
 *     responses:
 *       200:
 *         description: Donation deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.get('/donations/:donationId', getDonationById);
campaignRoute.patch('/donations/:donationId', authenticate, updateDonation);
campaignRoute.delete('/donations/:donationId', authenticate, authorizeAdmin, deleteDonation);

campaignRoute.post('/donations/notification',midtransNotification)

export default campaignRoute;
