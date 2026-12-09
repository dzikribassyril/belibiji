import { Router } from "express";
import { addProductImage, createProduct, deleteProduct, getPopularProducts, getProductById, getProductSummary, getProducts, updateProduct } from "../controllers/product.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";
import { authorizeProductOwner } from "../middleware/productOwner.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { getProductCertification, reviewProductCertification, downloadCertificate } from '../controllers/certification.controller.js';
import { analyzeProductReviewSentiment, createProductReview, deleteProductReview, getAllProductReviewsAdmin, getProductReviews, getProductReviewsForAi, getReview, updateProductReview } from "../controllers/productReview.controller.js";

const productRoute = Router();

/**
 * @swagger
 * tags:
 *   - name: Product Certification
 *     description: Product certificate metadata and document review by admin
 * components:
 *   schemas:
 *     SeedClass:
 *       type: string
 *       enum: [BR, BP, BD]
 *       description: 'BR = Benih Sebar / Label Biru; BP = Benih Pokok / Label Ungu; BD = Benih Dasar / Label Putih.'
 *     CertificationStatus:
 *       type: string
 *       enum: [pending, reviewed, needs_revision]
 *       description: 'pending = Menunggu pemeriksaan; reviewed = Dokumen diperiksa; needs_revision = Perlu perbaikan.'
 *     ProductCertificationMetadata:
 *       type: object
 *       nullable: true
 *       description: Internal metadata for admin or the supplier owner. Document bytes are only returned by the document download endpoint.
 *       properties:
 *         number:
 *           type: string
 *           maxLength: 120
 *           example: 02.BPSB-JB/BNH/2026/049
 *         issuer:
 *           type: string
 *           maxLength: 200
 *           example: BPSB-TPH Jawa Barat
 *         seedClass:
 *           $ref: '#/components/schemas/SeedClass'
 *         issuedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Optional issue date, serialized by the API as an ISO timestamp or null.
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         lotNumber:
 *           type: string
 *           maxLength: 120
 *           nullable: true
 *         status:
 *           $ref: '#/components/schemas/CertificationStatus'
 *         reviewedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         documentName:
 *           type: string
 *           example: sertifikat-benih.pdf
 *         documentMime:
 *           type: string
 *           enum: [application/pdf, image/jpeg, image/png]
 *         reviewNotes:
 *           type: string
 *           maxLength: 2000
 *           nullable: true
 *         revision:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     ProductCertificationResponse:
 *       type: object
 *       properties:
 *         data:
 *           $ref: '#/components/schemas/ProductCertificationMetadata'
 *     CertificationReviewRequest:
 *       type: object
 *       required: [status, revision]
 *       properties:
 *         status:
 *           type: string
 *           enum: [reviewed, needs_revision]
 *         reviewNotes:
 *           type: string
 *           maxLength: 2000
 *           description: Optional for reviewed; a non-empty note is required for needs_revision.
 *         revision:
 *           type: integer
 *           minimum: 1
 *           description: Use the current revision returned by GET certification. An outdated revision returns HTTP 409.
 *       example:
 *         status: reviewed
 *         reviewNotes: Nomor dan dokumen sudah sesuai.
 *         revision: 1
 *     CertificationReviewResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Pemeriksaan dokumen tersimpan.
 *         data:
 *           $ref: '#/components/schemas/ProductCertificationMetadata'
 *   responses:
 *     CertificationDocument:
 *       description: Certificate file downloaded as an attachment. Requires an authorized owner or admin token.
 *       headers:
 *         Content-Disposition:
 *           description: Attachment filename, including the original filename.
 *           schema:
 *             type: string
 *         Cache-Control:
 *           description: Private document; not cached.
 *           schema:
 *             type: string
 *             example: private, no-store
 *       content:
 *         application/pdf:
 *           schema:
 *             type: string
 *             format: binary
 *         image/jpeg:
 *           schema:
 *             type: string
 *             format: binary
 *         image/png:
 *           schema:
 *             type: string
 *             format: binary
 * /api/v1/product/{productId}/certification:
 *   get:
 *     tags: [Product Certification]
 *     summary: Get product certificate metadata (admin)
 *     description: Returns internal metadata and the current revision for admin review. The data field is null when the product has no certificate. No document bytes are included.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Certificate metadata retrieved, or data is null for a product without a certificate.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductCertificationResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
productRoute.get('/:productId/certification', authenticate, authorizeAdmin, getProductCertification);

/**
 * @swagger
 * /api/v1/product/{productId}/certification/review:
 *   patch:
 *     tags: [Product Certification]
 *     summary: Review a product certificate (admin)
 *     description: >-
 *       Records document review by BeliBiji admin. This is not official verification by the certificate issuer.
 *       Send status and the current revision from GET certification. reviewNotes is required for needs_revision.
 *       Expired certificates cannot be marked reviewed. Requesting a revision withdraws an already published product.
 *       Reviewing a certificate does not automatically publish the product.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CertificationReviewRequest'
 *     responses:
 *       200:
 *         description: Document review saved; use the returned revision for the next review.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CertificationReviewResponse'
 *       400:
 *         description: Invalid status/revision, missing correction notes, no certificate, or an expired certificate cannot be approved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Certificate revision has changed. Reload the current metadata before reviewing again.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
productRoute.patch('/:productId/certification/review', authenticate, authorizeAdmin, reviewProductCertification);

/**
 * @swagger
 * /api/v1/product/{productId}/certification/document:
 *   get:
 *     tags: [Product Certification]
 *     summary: Download a product certificate document (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         $ref: '#/components/responses/CertificationDocument'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
productRoute.get('/:productId/certification/document', authenticate, authorizeAdmin, downloadCertificate);

/**
 * @swagger
 * /api/v1/product:
 *   get:
 *     tags: [Products]
 *     summary: Get all products, can be filtered by query
 *     parameters:
 *       - in: query
 *         name: supplierId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by supplier ID
 *       - in: query
 *         name: varietyId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by seed variety ID
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by product name
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [requested, communicating, ready, out_of_stock, closed]
 *         description: Filter by product status
 *     responses:
 *       200:
 *         description: List of products
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllProductResponse'
 *   post:
 *     tags: [Products]
 *     summary: Create supplier product
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/AdminProductCreateRequest'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
*/
productRoute.get('/',getProducts);
productRoute.get('/admin/all', authenticate, authorizeAdmin, getProducts);

productRoute.get('/admin/summary', authenticate, authorizeAdmin, getProductSummary);
productRoute.get('/admin/:productId', authenticate, authorizeAdmin, getProductById);
productRoute.post('/admin/:productId/images', authenticate, authorizeAdmin, addProductImage);
/**
 * @swagger
 * /api/v1/product/popular:
 *   get:
 *     tags: [Products]
 *     summary: Get popular products by total bought, filterable by rating
 *     parameters:
 *       - in: query
 *         name: minRating
 *         schema:
 *           type: number
 *           minimum: 0
 *           maximum: 5
 *         description: Minimum average rating
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Max results
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Offset for pagination
 *     responses:
 *       200:
 *         description: Popular products
 */
productRoute.get('/popular', getPopularProducts);
productRoute.post('/',authenticate,authorizeAdmin,upload.single('imageFile'),createProduct);

/**
 * @swagger
 * /api/v1/product/{productId}:
 *   get:
 *     tags: [Products]
 *     summary: Get product by its ID
 *     parameters: 
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses: 
 *       200: 
 *         description: Product Details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *     
 */
productRoute.get('/:productId/reviews', getProductReviews);
productRoute.get('/:productId/reviews/ai', authenticate, authorizeAdmin, getProductReviewsForAi);
productRoute.get('/:productId',getProductById);
/**
 * @swagger
 * /api/v1/product/{productId}:
 *   patch:
 *     tags: [Products]
 *     summary: edit product field (admin)
 *     description: File uploads for this endpoint should be tested using tools such as Postman, as Swagger UI has limitations with multipart/form-data file uploads.
 *     security:
 *       - bearerAuth: []
 *     parameters: 
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/ProductUpdateRequest'
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
productRoute.patch('/:productId',authenticate ,authorizeProductOwner,upload.single('imageFile'),updateProduct);

/**
 * @swagger
 * /api/v1/product/{productId}:
 *   delete:
 *     tags: [Products]
 *     summary: delete product by its id (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401: 
 *         $ref: '#/components/responses/Unauthorized'
 *     
 */
productRoute.delete('/:productId',authenticate,authorizeProductOwner,deleteProduct);

// Product Reviews

productRoute.get('/review/admin/all', authenticate, authorizeAdmin, getAllProductReviewsAdmin);

productRoute.post('/review/:reviewId/analyze', authenticate, authorizeAdmin, analyzeProductReviewSentiment);

productRoute.get('/review/:orderItemId',authenticate,getReview);

productRoute.post('/review', authenticate, upload.single('imageFile'), createProductReview);
productRoute.patch('/:reviewId/review', authenticate, upload.single('imageFile'), updateProductReview);
productRoute.delete('/:reviewId/review', authenticate, deleteProductReview);

export default productRoute;
