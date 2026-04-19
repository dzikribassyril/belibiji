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
	updateDonation,
	deleteDonation,
  getDonationPaymentToken,
  getDonationSummary,
  getDonationStats,
  cancelDonation,
  retryDonationPayment,
} from "../controllers/donation.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";
import { midtransNotification } from "../controllers/midtrans.controller.js";
import upload from "../middleware/upload.middleware.js";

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
 *         multipart/form-data:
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
campaignRoute.post('/conservations', authenticate, authorizeAdmin,upload.single('imageFile'), createConservationCampaign);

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
 *         multipart/form-data:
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
campaignRoute.patch('/conservations/:campaignId', authenticate, authorizeAdmin,upload.single('imageFile'), updateConservationCampaign);
campaignRoute.delete('/conservations/:campaignId', authenticate, authorizeAdmin, deleteConservationCampaign);

/**
 * @swagger
 * /api/v1/campaign/admin/donations:
 *   get:
 *     tags: [Donations]
 *     summary: Get all donations (Admin only)
 *     description: |
 *       Mendapatkan semua donasi. Bisa difilter menggunakan query parameter.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: campaignId
 *         schema:
 *           type: string
 *         description: Filter donasi berdasarkan campaign
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter donasi berdasarkan user
 *     responses:
 *       200:
 *         description: List of donations
 *         content:
 *           application/json:
 *             example:
 *               data:
 *                 - donationId: "52693e4a-1ac7-4668-9611-e5a7945e412c"
 *                   campaignId: "xxx"
 *                   userId: "xxx"
 *                   amount: 150000
 *                   paymentStatus: "paid"
 *                   paymentMethod: "bank_transfer"
 *                   paymentDate: "2026-04-01T10:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
campaignRoute.get('/admin/donations', authenticate, authorizeAdmin, getDonations);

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
 *              $ref: '#/components/schemas/CreateDonationResponse'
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
campaignRoute.get('/donations/:donationId', authenticate,getDonationById);
campaignRoute.patch('/donations/:donationId', authenticate,authorizeAdmin, updateDonation);
campaignRoute.delete('/donations/:donationId', authenticate,authorizeAdmin, deleteDonation);

/**
 * @swagger
 * /api/v1/campaign/donations/{donationId}/cancel:
 *   patch:
 *     tags: [Donations]
 *     summary: cancel donation (user)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/DonationIdParam'
 *     responses:
 *       200:
 *         description: donation cancelled
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CancelDonationResponse'
 *       403:
 *         description: Forbidden - cannot cancel other user's donations
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.patch('/donation/:donationId/cancel',authenticate, cancelDonation);
/**
 * @swagger
 * /api/v1/campaign/donations/{donationId}/retry-payment:
 *   patch:
 *     tags: [Donations]
 *     summary: retry donation (user retry payment token if their payment is expired or failed)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/DonationIdParam'
 *     responses:
 *       200:
 *         description: Donation recreated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RetryPaymentTokenResponse'
 *       403:
 *         description: Forbidden - cannot update other user's donations
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
campaignRoute.patch('/donation/:donationId/retry-payment',authenticate, retryDonationPayment);

/**
 * @swagger
 * /api/v1/campaign/donations/notification:
 *  post:
 *    summary: Midtrans Payment Notification Webhook
 *    description: |
 *      ⚠️ **Internal webhook endpoint — do not call from frontend.**
 *       
 *      This endpoint is automatically called by Midtrans server when payment status changes.
 *      Frontend should use `GET /campaign/donations/:donationId` to check payment status instead.
 *      KALO PAKE API INI, LU HARUS NGEFORWARD PORT DULU SERVERNYA PAKE NGROK, TERUS RUBAH LINK NOTIFICATIONNYA DI MIDTRANS
 *    tags: [Donations]
 *    requestBody:
 *      content:
 *        application/json:
 *          example:
 *            order_id: "52693e4a-1ac7-4668-9611-e5a7945e412c"
 *            transaction_status: "settlement"
 *            fraud_status: "accept"
 *            payment_type: "bank_transfer"
 *    responses:
 *      200:
 *        description: OK
 */
campaignRoute.post('/donations/notification',midtransNotification)


/**
 * @swagger
 * /api/v1/campaign/donations/{donationId}/payment-token:
 *  get:
 *    tags: [Donations]
 *    summary: Get payment token for pending donation
 *    description: |
 *      Digunakan ketika user sudah membuat donasi tapi belum bayar.
 *      Misalnya user logout lalu login lagi, gunakan endpoint ini untuk mendapatkan token dan redirect_url kembali.
 *      
 *      **Catatan:**
 *      - Hanya bisa diakses oleh user pemilik donasi atau admin
 *      - Donasi harus berstatus `pending`
 *      - Token expired setelah 24 jam sejak donasi dibuat, status otomatis berubah ke `expired`
 *    security:
 *      - bearerAuth: []
 *    parameters:
 *      - in: path
 *        name: donationId
 *        required: true
 *        schema:
 *          type: string
 *        description: ID donasi yang ingin dibayar
 *    responses:
 *      200:
 *        description: Berhasil mendapatkan token
 *        content:
 *          application/json:
 *            example:
 *              data:
 *                token: "abc123xyz"
 *                redirect_url: "https://app.sandbox.midtrans.com/snap/v2/vtweb/abc123xyz"
 *      400:
 *        description: Donasi sudah expired atau sudah dibayar
 *        content:
 *          application/json:
 *            examples:
 *              expired:
 *                value:
 *                  message: "Donation has expired, please create a new donation"
 *              alreadyPaid:
 *                value:
 *                  message: "Donation is already paid"
 *      403:
 *        description: Forbidden
 *        content:
 *          application/json:
 *            example:
 *              message: "Forbidden: You can only access your own donation"
 *      404:
 *        description: Donation not found
 *        content:
 *          application/json:
 *            example:
 *              message: "Donation not found"
 */
campaignRoute.get('/donations/:donationId/payment-token', authenticate, getDonationPaymentToken);

/**
 * @swagger
 * /api/v1/campaign/admin/donations/stats:
 *   get:
 *     tags: [Donations]
 *     summary: Get donation statistics (Admin only)
 *     description: |
 *       Mendapatkan statistik global donasi untuk overview dashboard admin.
 *       Menampilkan total donasi, breakdown per status, dan total uang terkumpul.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Donation statistics
 *         content:
 *           application/json:
 *             example:
 *               data:
 *                 total: 150
 *                 byStatus:
 *                   paid: 120
 *                   pending: 20
 *                   failed: 7
 *                   expired: 3
 *                 totalAmountCollected: 45000000
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
campaignRoute.get('/admin/donations/stats', authenticate, authorizeAdmin, getDonationStats);

/**
 * @swagger
 * /api/v1/campaign/admin/donations/summary:
 *   get:
 *     tags: [Donations]
 *     summary: Get donation summary per campaign (Admin only)
 *     description: |
 *       Mendapatkan ringkasan donasi per campaign.
 *       Menampilkan progress campaign, jumlah donatur, target, dan jumlah terkumpul.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Donation summary per campaign
 *         content:
 *           application/json:
 *             example:
 *               data:
 *                 - campaignId: "xxx"
 *                   title: "Save The Coral"
 *                   targetAmount: 10000000
 *                   collectedAmount: 7000000
 *                   _count:
 *                     donations: 23
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
campaignRoute.get('/admin/donations/summary', authenticate, authorizeAdmin, getDonationSummary);

export default campaignRoute;
