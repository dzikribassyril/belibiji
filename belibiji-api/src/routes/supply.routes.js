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
 * /api/v1/supply/suppliers/{supplierId}/products:
 *   post:
 *     tags: [Products]
 *     summary: Create supplier product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SupplierIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductCreateRequest'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   get:
 *     tags: [Products]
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
 *               $ref: '#/components/schemas/ProductListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
supplyRoute.post('/suppliers/:supplierId/products', authenticate, authorizeSupplierOwner, uploadCertificate, createSupplyProduct);
supplyRoute.get('/suppliers/:supplierId/products', authenticate, authorizeSupplierOwner, getSupplierProducts);
supplyRoute.get('/suppliers/:supplierId/products/:productId/certification/document', authenticate, authorizeSupplierOwner, downloadCertificate);
/**
 * @swagger
 * /api/v1/supply/suppliers/{supplierId}/products/{productId}:
 *   patch:
 *     tags: [Products]
 *     summary: Update supplier product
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

