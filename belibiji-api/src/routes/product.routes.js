import { Router } from "express";
import { createProduct, deleteProduct, getPopularProducts, getProductById, getProducts, updateProduct } from "../controllers/product.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { getProductCertification, reviewProductCertification, downloadCertificate } from '../controllers/certification.controller.js';
import { analyzeProductReviewSentiment, createProductReview, deleteProductReview, getAllProductReviewsAdmin, getProductReviews, getProductReviewsForAi, getReview, updateProductReview } from "../controllers/productReview.controller.js";

const productRoute = Router();

productRoute.get('/:productId/certification', authenticate, authorizeAdmin, getProductCertification);
productRoute.patch('/:productId/certification/review', authenticate, authorizeAdmin, reviewProductCertification);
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
productRoute.patch('/:productId',authenticate,authorizeAdmin,upload.single('imageFile'),updateProduct);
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
productRoute.delete('/:productId',authenticate,authorizeAdmin,deleteProduct);

// Product Reviews

productRoute.get('/review/admin/all', authenticate, authorizeAdmin, getAllProductReviewsAdmin);

productRoute.post('/review/:reviewId/analyze', authenticate, authorizeAdmin, analyzeProductReviewSentiment);

productRoute.get('/review/:orderItemId',authenticate,getReview);

productRoute.post('/review', authenticate, upload.single('imageFile'), createProductReview);
productRoute.patch('/:reviewId/review', authenticate, upload.single('imageFile'), updateProductReview);
productRoute.delete('/:reviewId/review', authenticate, deleteProductReview);
export default productRoute;
