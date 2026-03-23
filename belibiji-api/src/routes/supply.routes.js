import { Router } from "express";
import {
	applySupplier,
	createSupplyProduct,
	deleteSupplyProduct,
	getPendingSuppliers,
	getSupplierDetail,
	getSupplierProducts,
	reviewSupplier,
	updateSupplyProduct,
	updateSupplyProductImage,
} from "../controllers/supply.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const supplyRoute = Router();

supplyRoute.post('/suppliers/apply', authenticate, applySupplier);
supplyRoute.get('/suppliers/:supplierId', authenticate, getSupplierDetail);

supplyRoute.get('/admin/suppliers/pending', authenticate, authorizeAdmin, getPendingSuppliers);
supplyRoute.patch('/admin/suppliers/:supplierId/verify', authenticate, authorizeAdmin, reviewSupplier);

supplyRoute.post('/suppliers/:supplierId/products', authenticate, createSupplyProduct);
supplyRoute.get('/suppliers/:supplierId/products', authenticate, getSupplierProducts);
supplyRoute.patch('/suppliers/:supplierId/products/:productId', authenticate, updateSupplyProduct);
supplyRoute.patch('/suppliers/:supplierId/products/:productId/image', authenticate, updateSupplyProductImage);
supplyRoute.delete('/suppliers/:supplierId/products/:productId', authenticate, deleteSupplyProduct);

export default supplyRoute;
