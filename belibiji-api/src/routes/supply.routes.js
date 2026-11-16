import { Router } from "express";
import {
	applySupplier,
	createSeedVariety,
	createSupplyProduct,
	createWarehouse,
	deleteSeedVariety,
	deleteSupplyProduct,
	deleteWarehouse,
	getSuppliers,
	getSeedVarietyById,
	getSeedVarieties,
	getSupplierDetail,
	getSupplierProducts,
	getWarehouseById,
	getWarehouses,
	reviewSupplier,
	updateSeedVariety,
	updateSupplyProduct,
	updateSupplyProductImage,
	updateWarehouse,
} from "../controllers/supply.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";
import { authorizeSupplierOwner, uploadCertificate } from '../middleware/certification.middleware.js';
import { downloadCertificate } from '../controllers/certification.controller.js';

const supplyRoute = Router();

/**
 * @swagger
 * /api/v1/supply/suppliers/apply:
 *   post:
 *     tags: [Suppliers]
 *     summary: Apply as supplier
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SupplierApplyRequest'
 *     responses:
 *       201:
 *         description: Apply request submitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageSupplierResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.post('/suppliers/apply', authenticate,  applySupplier);

import { getMySupplier, /* ...rest */ } from "../controllers/supply.controller.js";
supplyRoute.get('/suppliers/me', authenticate, getMySupplier);
/**
 * @swagger
 * /api/v1/supply/suppliers/{supplierId}:
 *   get:
 *     tags: [Suppliers]
 *     summary: Get supplier detail
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *     responses:
 *       200:
 *         description: Supplier detail retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplierResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/suppliers/:supplierId', authenticate, getSupplierDetail);

/**
 * @swagger
 * /api/v1/supply/admin/suppliers:
 *   get:
 *     tags: [Suppliers]
 *     summary: Get supplier list (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Suppliers retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplierListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/admin/suppliers', authenticate, authorizeAdmin, getSuppliers);

/**
 * @swagger
 * /api/v1/supply/admin/suppliers/{supplierId}/verify:
 *   patch:
 *     tags: [Suppliers]
 *     summary: Verify supplier (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SupplierReviewRequest'
 *     responses:
 *       200:
 *         description: Supplier review updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageSupplierResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.patch('/admin/suppliers/:supplierId/verify', authenticate, authorizeAdmin, reviewSupplier);

/**
 * @swagger
 * /api/v1/supply/seed-varieties:
 *   get:
 *     tags: [Seed Varieties]
 *     summary: Get seed varieties for product creation options
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Seed varieties retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SeedVarietyListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Seed Varieties]
 *     summary: Create seed variety (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SeedVarietyCreateRequest'
 *     responses:
 *       201:
 *         description: Seed variety created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageSeedVarietyResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/seed-varieties', authenticate, getSeedVarieties);
supplyRoute.post('/seed-varieties', authenticate, authorizeAdmin, createSeedVariety);

/**
 * @swagger
 * /api/v1/supply/seed-varieties/{varietyId}:
 *   get:
 *     tags: [Seed Varieties]
 *     summary: Get seed variety detail
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/VarietyIdParam'
 *     responses:
 *       200:
 *         description: Seed variety detail retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SeedVarietyResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   patch:
 *     tags: [Seed Varieties]
 *     summary: Update seed variety (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/VarietyIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SeedVarietyUpdateRequest'
 *     responses:
 *       200:
 *         description: Seed variety updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageSeedVarietyResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   delete:
 *     tags: [Seed Varieties]
 *     summary: Delete seed variety (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/VarietyIdParam'
 *     responses:
 *       200:
 *         description: Seed variety deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/seed-varieties/:varietyId', authenticate, getSeedVarietyById);
supplyRoute.patch('/seed-varieties/:varietyId', authenticate, authorizeAdmin, updateSeedVariety);
supplyRoute.delete('/seed-varieties/:varietyId', authenticate, authorizeAdmin, deleteSeedVariety);

/**
 * @swagger
 * /api/v1/supply/warehouses:
 *   get:
 *     tags: [Warehouses]
 *     summary: Get warehouses for product creation options
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Warehouses retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WarehouseListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Warehouses]
 *     summary: Create warehouse (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WarehouseCreateRequest'
 *     responses:
 *       201:
 *         description: Warehouse created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageWarehouseResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/warehouses', authenticate, getWarehouses);
supplyRoute.post('/warehouses',authenticate, authorizeAdmin, createWarehouse);

/**
 * @swagger
 * /api/v1/supply/warehouses/{warehouseId}:
 *   get:
 *     tags: [Warehouses]
 *     summary: Get warehouse detail
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WarehouseIdParam'
 *     responses:
 *       200:
 *         description: Warehouse detail retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WarehouseResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   patch:
 *     tags: [Warehouses]
 *     summary: Update warehouse (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WarehouseIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WarehouseUpdateRequest'
 *     responses:
 *       200:
 *         description: Warehouse updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageWarehouseResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   delete:
 *     tags: [Warehouses]
 *     summary: Delete warehouse (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WarehouseIdParam'
 *     responses:
 *       200:
 *         description: Warehouse deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.get('/warehouses/:warehouseId', authenticate, getWarehouseById);
supplyRoute.patch('/warehouses/:warehouseId', authenticate, authorizeAdmin, updateWarehouse);
supplyRoute.delete('/warehouses/:warehouseId', authenticate, authorizeAdmin, deleteWarehouse);

/**
 * @swagger
 * tags:
 *   - name: Supply
 *     description: Supplier product submissions and certificate documents
 * components:
 *   schemas:
 *     SupplyProductFields:
 *       type: object
 *       properties:
 *         varietyId:
 *           type: string
 *           format: uuid
 *         warehouseId:
 *           type: string
 *           format: uuid
 *         productName:
 *           type: string
 *         category:
 *           type: string
 *           enum: [vegetable, fruit, grain, herb, flower, other]
 *         price:
 *           type: number
 *           minimum: 0
 *         quantity:
 *           type: integer
 *           minimum: 0
 *         imageUrl:
 *           type: string
 *           nullable: true
 *         description:
 *           type: string
 *           nullable: true
 *     SupplyCertificationFields:
 *       type: object
 *       description: >-
 *         Certificate fields are optional for products without a certificate. When hasCertificate is true,
 *         certificateNumber, certificateIssuer and certificateSeedClass are required; certificateFile is also required for a new certificate.
 *         An existing certificate file is retained when no replacement file is uploaded.
 *       properties:
 *         hasCertificate:
 *           type: boolean
 *           description: Select true to supply certificate metadata or false to remove/omit the certificate. On PATCH, omit all certificate fields to keep the current certificate unchanged.
 *         certificateFile:
 *           type: string
 *           format: binary
 *           description: PDF, JPG/JPEG or PNG, maximum 5 MB (5242880 bytes). Required for a new certificate; optional when retaining the existing document.
 *         certificateNumber:
 *           type: string
 *           maxLength: 120
 *           description: Free text copied from the certificate, required when hasCertificate is true. No fixed numbering pattern is enforced.
 *         certificateIssuer:
 *           type: string
 *           maxLength: 200
 *           description: Free-text issuer name, such as BPSB, LSSM or another institution; required when hasCertificate is true.
 *         certificateSeedClass:
 *           $ref: '#/components/schemas/SeedClass'
 *         certificateLotNumber:
 *           type: string
 *           maxLength: 120
 *           nullable: true
 *           description: Optional lot number; omitted, empty or null values are stored as null.
 *         certificateIssuedAt:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Optional issue date (YYYY-MM-DD), not in the future. Omitted, empty or null values are stored as null.
 *         certificateExpiresAt:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Optional expiry date (YYYY-MM-DD). Must not precede the issue date when both are supplied. May be supplied without an issue date.
 *     SupplyProductCreateRequest:
 *       allOf:
 *         - $ref: '#/components/schemas/SupplyProductFields'
 *         - $ref: '#/components/schemas/SupplyCertificationFields'
 *         - type: object
 *           required: [varietyId, warehouseId, productName, category, price, quantity]
 *     SupplyProductUpdateRequest:
 *       allOf:
 *         - $ref: '#/components/schemas/SupplyProductFields'
 *         - $ref: '#/components/schemas/SupplyCertificationFields'
 *     SupplyProduct:
 *       allOf:
 *         - $ref: '#/components/schemas/Product'
 *         - type: object
 *           properties:
 *             certification:
 *               $ref: '#/components/schemas/ProductCertificationMetadata'
 *     SupplyProductResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/SupplyProduct'
 *     SupplyProductListResponse:
 *       type: object
 *       properties:
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SupplyProduct'
 * /api/v1/supply/suppliers/{supplierId}/products:
 *   post:
 *     tags: [Supply]
 *     summary: Submit a supplier product with optional seed certification
 *     description: >-
 *       Requires the verified supplier owner or admin token. Use multipart/form-data to upload a certificate.
 *       JSON is supported for a product without a new document upload.
 *       If hasCertificate is true, number, issuer, seed class and a document are required.
 *       Lot number, issue date and expiry date are optional. A new certificate starts pending admin review.
 *       Without a certificate, omit certificate fields or set hasCertificate to false without a file.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/SupplyProductCreateRequest'
 *           encoding:
 *             certificateFile:
 *               contentType: application/pdf, image/jpeg, image/png
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SupplyProductCreateRequest'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplyProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Access is restricted to the verified supplier owner or admin.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       413:
 *         description: Certificate document exceeds the 5 MB limit.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     tags: [Supply]
 *     summary: Get supplier products
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *     responses:
 *       200:
 *         description: Products retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplyProductListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.post('/suppliers/:supplierId/products', authenticate, authorizeSupplierOwner, uploadCertificate, createSupplyProduct);
supplyRoute.get('/suppliers/:supplierId/products', authenticate, authorizeSupplierOwner, getSupplierProducts);

/**
 * @swagger
 * /api/v1/supply/suppliers/{supplierId}/products/{productId}/certification/document:
 *   get:
 *     tags: [Supply]
 *     summary: Download a product certificate document (supplier owner)
 *     description: The supplier owner or admin can download the original document. A supplier cannot access another supplier's certificate.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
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
supplyRoute.get('/suppliers/:supplierId/products/:productId/certification/document', authenticate, authorizeSupplierOwner, downloadCertificate);
/**
 * @swagger
 * /api/v1/supply/suppliers/{supplierId}/products/{productId}:
 *   patch:
 *     tags: [Supply]
 *     summary: Update a supplier product or its certificate
 *     description: >-
 *       Requires the verified supplier owner or admin token. Omit all certificate fields to preserve the certificate.
 *       JSON supports metadata-only updates; use multipart/form-data to replace a document.
 *       To update it, send hasCertificate true with number, issuer and seed class; upload a replacement document only if needed.
 *       Optional certificate fields omitted during a certificate update become null. Certificate changes reset review to pending
 *       and return an already published product to requested. To remove the certificate, send hasCertificate false without a file.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/SupplyProductUpdateRequest'
 *           encoding:
 *             certificateFile:
 *               contentType: application/pdf, image/jpeg, image/png
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SupplyProductUpdateRequest'
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplyProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       413:
 *         description: Certificate document exceeds the 5 MB limit.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     tags: [Products]
 *     summary: Delete supplier product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.patch('/suppliers/:supplierId/products/:productId', authenticate, authorizeSupplierOwner, uploadCertificate, updateSupplyProduct);

/**
 * @swagger
 * /api/v1/supply/suppliers/{supplierId}/products/{productId}/image:
 *   patch:
 *     tags: [Products]
 *     summary: Update supplier product image
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductImageUpdateRequest'
 *     responses:
 *       200:
 *         description: Product image updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.patch('/suppliers/:supplierId/products/:productId/image', authenticate, authorizeSupplierOwner, updateSupplyProductImage);
supplyRoute.delete('/suppliers/:supplierId/products/:productId', authenticate, authorizeSupplierOwner, deleteSupplyProduct);

export default supplyRoute;

