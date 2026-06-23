import { Router } from "express";

import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";
import { cancelOrder, createOrder, deleteOrder, getOrderById, getOrderPaymentToken, getOrders, getOrdersByCustomer, updateOrderStatus } from "../controllers/order.controller.js";

const orderRoute = Router();

/**
 * @swagger
 * /api/v1/order:
 *   get:
 *     tags: [Orders]
 *     summary: Get all orders (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: orderStatus
 *         schema:
 *           type: string
 *           enum: [pending, paid, failed, cancelled]
 *         description: Filter by order status
 *     responses:
 *       200:
 *         description: List of all orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *   post:
 *     tags: [Orders]
 *     summary: Create a new order
 *     description: |
 *       Create a new order with items and shipping details.
 *       Returns Midtrans payment token for checkout.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, shippingAddress, shippingCost]
 *             properties:
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 description: Array of products to order
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId:
 *                       type: string
 *                       format: uuid
 *                       example: "660e8400-e29b-41d4-a716-446655440111"
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 2
 *               shippingAddress:
 *                 type: string
 *                 description: Full shipping address
 *                 example: "Jl. Ahmad Yani No. 45, Bandung, Jawa Barat 40123"
 *               shippingCost:
 *                 type: number
 *                 minimum: 0
 *                 description: Shipping cost in IDR
 *                 example: 30000
 *           examples:
 *             single_item:
 *               summary: Order with single item
 *               value:
 *                 items:
 *                   - productId: "0529b726-0c0b-4091-b5b9-f250dfb25d94"
 *                     quantity: 1
 *                 shippingAddress: "Jl. Merdeka No. 123, Jakarta, 12345"
 *                 shippingCost: 25000
 *             multiple_items:
 *               summary: Order with multiple items
 *               value:
 *                 items:
 *                   - productId: "cb2fc1f3-9dff-4289-8f75-e19a2251a6b8"
 *                     quantity: 3
 *                   - productId: "0529b726-0c0b-4091-b5b9-f250dfb25d94"
 *                     quantity: 2
 *                 shippingAddress: "Jl. Ahmad Yani No. 45, Bandung, Jawa Barat 40123"
 *                 shippingCost: 30000
 *     responses:
 *       201:
 *         description: Order created successfully with Midtrans payment token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "order created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: object
 *                       properties:
 *                         orderId:
 *                           type: string
 *                           format: uuid
 *                         customerId:
 *                           type: string
 *                           format: uuid
 *                           description: Same as authenticated user ID
 *                         totalPrice:
 *                           type: number
 *                           example: 285000
 *                         shippingAddress:
 *                           type: string
 *                         shippingCost:
 *                           type: number
 *                         orderStatus:
 *                           type: string
 *                           example: "pending"
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         customer:
 *                           type: object
 *                         orderItems:
 *                           type: array
 *                         payment:
 *                           type: object
 *                     payment:
 *                       type: object
 *                       properties:
 *                         token:
 *                           type: string
 *                           description: Midtrans Snap token
 *                         redirectUrl:
 *                           type: string
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized - Missing authentication token
 *       404:
 *         description: Not Found - Product not found or insufficient stock
 *       500:
 *         description: Internal Server Error
 *       
 */
orderRoute.get('/', authenticate, authorizeAdmin, getOrders);
orderRoute.post('/', authenticate, createOrder);
/**
 * @swagger
 * /api/v1/order/{orderId}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/OrderIdParam'
 *     responses:
 *       200:
 *         description: Order details with items
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   allOf:
 *                     - $ref: '#/components/schemas/Order'
 *                     - type: object
 *                       properties:
 *                         items:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/OrderItem'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/OrderIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderStatus]
 *             properties:
 *               orderStatus:
 *                 type: string
 *                 enum: [pending, paid, failed, cancelled]
 *                 example: 'paid'
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Order status updated successfully'
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   delete:
 *     tags: [Orders]
 *     summary: Delete order by ID (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/OrderIdParam'
 *     responses:
 *       200:
 *         description: Order deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
orderRoute.get('/:orderId', authenticate, getOrderById);
orderRoute.patch('/:orderId', authenticate, authorizeAdmin, updateOrderStatus);
orderRoute.delete('/:orderId', authenticate, authorizeAdmin, deleteOrder);

/**
 * @swagger
 * /api/v1/order/{orderId}/payment-token:
 *   get:
 *    tags: [Orders]
 *    summary: Get payment token for pending order
 *    description: |
 *      Digunakan ketika user sudah membuat order tapi belum bayar.
 *      Misalnya user logout lalu login lagi, gunakan endpoint ini untuk mendapatkan token dan redirect_url kembali.
 *      
 *      **Catatan:**
 *      - Hanya bisa diakses oleh user pemilik order atau admin
 *      - order harus berstatus `pending`
 *      - Token expired setelah 24 jam sejak order dibuat, status otomatis berubah ke `expired`
 *    security:
 *      - bearerAuth: []
 *    parameters:
 *      - in: path
 *        name: orderId
 *        required: true
 *        schema:
 *          type: string
 *        description: ID order yang ingin dibayar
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
 *        description: order sudah expired atau sudah dibayar
 *        content:
 *          application/json:
 *            examples:
 *              expired:
 *                value:
 *                  message: "Order has expired, please create a new order"
 *              alreadyPaid:
 *                value:
 *                  message: "Order is already paid"
 *      403:
 *        description: Forbidden
 *        content:
 *          application/json:
 *            example:
 *              message: "Forbidden: You can only access your own order"
 *      404:
 *        description: Order not found
 *        content:
 *          application/json:
 *            example:
 *              message: "Order not found"
 */
orderRoute.get('/:orderId/payment-token', authenticate, getOrderPaymentToken);
/**
 * @swagger
 * /api/v1/order/{orderId}/cancel:
 *   patch:
 *     tags: [Orders]
 *     summary: cancel order (user)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/OrderIdParam'
 *     responses:
 *       200:
 *         description: order cancelled
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CancelOrderResponse'
 *       403:
 *         description: Forbidden - cannot cancel other user's orders
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
orderRoute.patch('/:orderId/cancel', authenticate, cancelOrder);

/** 
 * @swagger
 * /api/v1/order/customer/{customerId}:
 *   get:
 *     tags: [Orders]
 *     summary: Get all orders for a specific customer
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Customer ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: orderStatus
 *         schema:
 *           type: string
 *           enum: [pending, paid, failed, cancelled]
 *         description: Filter by order status
 *     responses:
 *       200:
 *         description: Customer's orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
orderRoute.get('/customer/:customerId', authenticate, getOrdersByCustomer);

export default orderRoute;