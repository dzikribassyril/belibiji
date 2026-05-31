import { Router } from "express";
import { midtransNotification, midtransRedirectAfterPayment } from "../controllers/midtrans.controller.js";

const midtransNotifRoute = Router();

/**
 * @swagger
 * /api/v1/midtrans/notification:
 *  post:
 *    tags: [Midtrans]
 *    summary: Midtrans Payment Notification Webhook
 *    description: |
 *      ⚠️ **Internal webhook endpoint — do not call from frontend.**
 *      This endpoint is automatically called by Midtrans server when payment status changes.
 *      Frontend should use `GET /campaign/donations/:donationId` or `GET /order/:orderId` to check payment status instead.
 *      KALO PAKE API INI, LU HARUS NGEFORWARD PORT DULU SERVERNYA PAKE NGROK, TERUS RUBAH LINK NOTIFICATIONNYA DI MIDTRANS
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
midtransNotifRoute.post('/notification', midtransNotification)

midtransNotifRoute.get('/finish', midtransRedirectAfterPayment)

export default midtransNotifRoute;