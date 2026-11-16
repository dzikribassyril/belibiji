import prisma from '../config/db.js';
import { readCertification, certificationPrivateSelect, resetCertificationReview, withProductLock, certificationError } from '../services/certificationService.js';

// Pastikan user yang login adalah pemilik supplier (atau admin)
const assertSupplierOwnership = async (req, supplierId) => {
	const supplier = await prisma.supplier.findUnique({ where: { supplierId } });
	if (!supplier) {
		const error = new Error('supplier not found');
		error.statusCode = 404;
		throw error;
	}
	if (req.user?.userId !== supplier.userId && req.user?.role !== 'ADMIN') {
		const error = new Error('Forbidden: supplier does not belong to you');
		error.statusCode = 403;
		throw error;
	}
	return supplier;
};

const supplierProductInclude = {
	certification: { select: certificationPrivateSelect },
	variety: {
		select: {
			varietyId: true,
			name: true,
			plantType: true,
		},
	},
	warehouse: {
		select: {
			warehouseId: true,
			name: true,
			location: true,
		},
	},
};

export const applySupplier = async (req, res, next) => {
	try {
		const { farmName, farmLocation } = req.body;
		const userId = req.user?.userId;

		if (!farmName || !farmLocation) {
			return res.status(400).json({
				message: 'farmName and farmLocation are required',
			});
		}

		if (!userId) {
			return res.status(401).json({ message: 'unauthorized' });
		}

		const existingSupplier = await prisma.supplier.findUnique({
			where: { userId },
		});

		if (existingSupplier) {
			return res.status(409).json({
				message: 'user already has a supplier application',
				data: existingSupplier,
			});
		}

		const supplier = await prisma.supplier.create({
			data: {
				userId,
				farmName,
				farmLocation,
				verificationStatus: 'pending',
			},
		});

		return res.status(201).json({
			message: 'supplier application created',
			data: supplier,
		});
	} catch (error) {
		next(error);
	}
};

export const getSupplierDetail = async (req, res, next) => {
	try {
		const { supplierId } = req.params;
		const supplier = await prisma.supplier.findUnique({
			where: { supplierId },
		});

		if (!supplier) {
			return res.status(404).json({ message: 'supplier not found' });
		}

		return res.status(200).json({ data: supplier });
	} catch (error) {
		next(error);
	}
};

export const getSuppliers = async (req, res, next) => {
	try {
		const suppliers = await prisma.supplier.findMany({
			orderBy: { createdAt: 'desc' },
		});

		return res.status(200).json({ data: suppliers });
	} catch (error) {
		next(error);
	}
};

export const getMySupplier = async (req, res, next) => {
	try {
		const userId = req.user?.userId;

		if (!userId) {
			return res.status(401).json({ message: 'unauthorized' });
		}

		const supplier = await prisma.supplier.findUnique({
			where: { userId },
		});

		if (!supplier) {
			return res.status(404).json({ message: 'supplier not found' });
		}

		return res.status(200).json({ data: supplier });
	} catch (error) {
		next(error);
	}
};

export const getSeedVarieties = async (req, res, next) => {
	try {
		const varieties = await prisma.seedVariety.findMany({
			orderBy: { name: 'asc' },
		});

		return res.status(200).json({ data: varieties });
	} catch (error) {
		next(error);
	}
};

export const createSeedVariety = async (req, res, next) => {
	try {
		const { name, plantType, originRegion, conservationStatus, description } = req.body;

		if (!name || !plantType) {
			return res.status(400).json({ message: 'name and plantType are required' });
		}

		const variety = await prisma.seedVariety.create({
			data: {
				name,
				plantType,
				originRegion,
				conservationStatus,
				description,
			},
		});

		return res.status(201).json({
			message: 'seed variety created',
			data: variety,
		});
	} catch (error) {
		next(error);
	}
};

export const getSeedVarietyById = async (req, res, next) => {
	try {
		const { varietyId } = req.params;

		const variety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		if (!variety) {
			return res.status(404).json({ message: 'seed variety not found' });
		}

		return res.status(200).json({ data: variety });
	} catch (error) {
		next(error);
	}
};

export const updateSeedVariety = async (req, res, next) => {
	try {
		const { varietyId } = req.params;
		const { name, plantType, originRegion, conservationStatus, description } = req.body;

		const existingVariety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		if (!existingVariety) {
			return res.status(404).json({ message: 'seed variety not found' });
		}

		const variety = await prisma.seedVariety.update({
			where: { varietyId },
			data: {
				...(name !== undefined && { name }),
				...(plantType !== undefined && { plantType }),
				...(originRegion !== undefined && { originRegion }),
				...(conservationStatus !== undefined && { conservationStatus }),
				...(description !== undefined && { description }),
			},
		});

		return res.status(200).json({
			message: 'seed variety updated',
			data: variety,
		});
	} catch (error) {
		next(error);
	}
};

export const deleteSeedVariety = async (req, res, next) => {
	try {
		const { varietyId } = req.params;

		const existingVariety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		if (!existingVariety) {
			return res.status(404).json({ message: 'seed variety not found' });
		}

		await prisma.seedVariety.delete({ where: { varietyId } });

		return res.status(200).json({ message: 'seed variety deleted' });
	} catch (error) {
		if (error.code === 'P2003') {
			return res.status(400).json({ message: 'seed variety is still used by products' });
		}
		next(error);
	}
};

export const getWarehouses = async (req, res, next) => {
	try {
		const warehouses = await prisma.warehouse.findMany({
			select: {
				warehouseId: true,
				name: true,
				location: true,
			},
			orderBy: { name: 'asc' },
		});

		return res.status(200).json({ data: warehouses });
	} catch (error) {
		next(error);
	}
};

export const createWarehouse = async (req, res, next) => {
	try {
		const { name, location } = req.body;

		if (!name || !location) {
			return res.status(400).json({ message: 'name and location are required' });
		}

		const warehouse = await prisma.warehouse.create({
			data: {
				name,
				location,
			},
		});

		return res.status(201).json({
			message: 'warehouse created',
			data: warehouse,
		});
	} catch (error) {
		next(error);
	}
};

export const getWarehouseById = async (req, res, next) => {
	try {
		const { warehouseId } = req.params;

		const warehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });
		if (!warehouse) {
			return res.status(404).json({ message: 'warehouse not found' });
		}

		return res.status(200).json({ data: warehouse });
	} catch (error) {
		next(error);
	}
};

export const updateWarehouse = async (req, res, next) => {
	try {
		const { warehouseId } = req.params;
		const { name, location } = req.body;

		const existingWarehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });
		if (!existingWarehouse) {
			return res.status(404).json({ message: 'warehouse not found' });
		}

		const warehouse = await prisma.warehouse.update({
			where: { warehouseId },
			data: {
				...(name !== undefined && { name }),
				...(location !== undefined && { location }),
			},
		});

		return res.status(200).json({
			message: 'warehouse updated',
			data: warehouse,
		});
	} catch (error) {
		next(error);
	}
};

export const deleteWarehouse = async (req, res, next) => {
	try {
		const { warehouseId } = req.params;

		const existingWarehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });
		if (!existingWarehouse) {
			return res.status(404).json({ message: 'warehouse not found' });
		}

		await prisma.warehouse.delete({ where: { warehouseId } });

		return res.status(200).json({ message: 'warehouse deleted' });
	} catch (error) {
		if (error.code === 'P2003') {
			return res.status(400).json({ message: 'warehouse is still used by products' });
		}
		next(error);
	}
};

export const reviewSupplier = async (req, res, next) => {
	try {
		const { supplierId } = req.params;
		const { verificationStatus } = req.body;

		const allowedStatuses = ['verified', 'rejected'];
		if (!allowedStatuses.includes(verificationStatus)) {
			return res.status(400).json({
				message: 'verificationStatus must be either verified or rejected',
			});
		}

		const supplier = await prisma.supplier.findUnique({
			where: { supplierId },
		});
		if (!supplier) {
			return res.status(404).json({ message: 'supplier not found' });
		}

		const updatedSupplier = await prisma.supplier.update({
			where: { supplierId },
			data: { verificationStatus },
		});

		if (verificationStatus === 'verified') {
			await prisma.user.update({
				where: { userId: supplier.userId },
				data: { role: 'PETANI' }
			});
		} else if (verificationStatus === 'rejected') {
			await prisma.user.update({
				where: { userId: supplier.userId },
				data: { role: 'CUSTOMER' }
			});
		}

		return res.status(200).json({
			message: 'supplier verification updated',
			data: updatedSupplier,
		});
	} catch (error) {
		next(error);
	}
};

export const createSupplyProduct = async (req, res, next) => {
	try {
		const { supplierId } = req.params;
		const { varietyId, warehouseId, productName, category, price, quantity, imageUrl, description } = req.body;

		if (!varietyId || !warehouseId || !productName || !category || price === undefined || quantity === undefined) {
			return res.status(400).json({
				message: 'varietyId, warehouseId, productName, category, price, and quantity are required',
			});
		}

		if (!Number.isFinite(Number(price)) || Number(price) < 0) {
			return res.status(400).json({ message: 'price must be greater than 0' });
		}

		if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
			return res.status(400).json({ message: 'quantity cannot be negative' });
		}

		const supplier = await assertSupplierOwnership(req, supplierId);

		if (supplier.verificationStatus !== 'verified') {
			return res.status(400).json({
				message: 'supplier must be verified before creating product supply',
			});
		}

		const variety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		if (!variety) {
			return res.status(400).json({ message: 'invalid varietyId: seed variety not found' });
		}

		const warehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });
		if (!warehouse) {
			return res.status(400).json({ message: 'invalid warehouseId: warehouse not found' });
		}

		const certification = readCertification(req.body, req.file);
		const product = await prisma.product.create({
			data: {
				supplierId,
				varietyId,
				warehouseId,
				productName,
				category,
				price: Number(price),
				quantity: Number(quantity),
				imageUrl,
				description,
				...(certification && { certification: { create: certification } }),
			},
			include: supplierProductInclude,
		});

		return res.status(201).json({
			message: 'supply product created',
			data: product,
		});
	} catch (error) {
		next(error);
	}
};

export const updateSupplyProduct = async (req, res, next) => {
	try {
		const { supplierId, productId } = req.params;
		const { varietyId, warehouseId, productName, category, price, quantity, imageUrl, description } = req.body;

		const existingProduct = await prisma.product.findUnique({ where: { productId } });
		if (!existingProduct) {
			return res.status(404).json({ message: 'product not found' });
		}

		if (existingProduct.supplierId !== supplierId) {
			return res.status(403).json({ message: 'product does not belong to this supplier' });
		}

		// Verifikasi pemilik supplier (atau admin)
		await assertSupplierOwnership(req, supplierId);

		if (varietyId !== undefined) {
			const variety = await prisma.seedVariety.findUnique({ where: { varietyId } });
			if (!variety) {
				return res.status(400).json({ message: 'invalid varietyId: seed variety not found' });
			}
		}

		if (warehouseId !== undefined) {
			const warehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });
			if (!warehouse) {
				return res.status(400).json({ message: 'invalid warehouseId: warehouse not found' });
			}
		}

		if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
			return res.status(400).json({ message: 'price must be greater than 0' });
		}

		if (quantity !== undefined && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) {
			return res.status(400).json({ message: 'quantity cannot be negative' });
		}

		const updatedProduct = await withProductLock(prisma, productId, async (tx, current) => {
			if (current.supplierId !== supplierId) throw certificationError('Produk bukan milik supplier ini.', 403);
			const certification = readCertification(req.body, req.file, current.certification);
			const identityChanged = ['productName', 'varietyId', 'category'].some((key) => req.body[key] !== undefined && req.body[key] !== current[key]);
			const certificateChanged = certification !== undefined || (current.certification && identityChanged);
			let certificateUpdate = {};
			if (certification === null && current.certification) certificateUpdate = { certification: { delete: true } };
			else if (certification) certificateUpdate = { certification: current.certification
				? { update: { ...certification, revision: { increment: 1 } } }
				: { create: certification } };
			else if (current.certification && identityChanged) certificateUpdate = { certification: { update: resetCertificationReview } };
			return tx.product.update({
				where: { productId },
				data: {
					...(varietyId !== undefined && { varietyId }),
					...(warehouseId !== undefined && { warehouseId }),
					...(productName !== undefined && { productName }),
					...(category !== undefined && { category }),
					...(price !== undefined && { price: Number(price) }),
					...(quantity !== undefined && { quantity: Number(quantity) }),
					...(imageUrl !== undefined && { imageUrl }),
					...(description !== undefined && { description }),
					...certificateUpdate,
					...(certificateChanged && ['ready', 'out_of_stock'].includes(current.status) && { status: 'requested' }),
				},
				include: supplierProductInclude,
			});
		});

		return res.status(200).json({
			message: 'supply product updated',
			data: updatedProduct,
		});
	} catch (error) {
		next(error);
	}
};

export const updateSupplyProductImage = async (req, res, next) => {
	try {
		const { supplierId, productId } = req.params;
		const { imageUrl } = req.body;

		if (!imageUrl) {
			return res.status(400).json({ message: 'imageUrl is required' });
		}

		const existingProduct = await prisma.product.findUnique({ where: { productId } });
		if (!existingProduct) {
			return res.status(404).json({ message: 'product not found' });
		}

		if (existingProduct.supplierId !== supplierId) {
			return res.status(403).json({ message: 'product does not belong to this supplier' });
		}

		// Verifikasi pemilik supplier (atau admin)
		await assertSupplierOwnership(req, supplierId);

		const updatedProduct = await prisma.product.update({
			where: { productId },
			data: { imageUrl },
			include: supplierProductInclude,
		});

		return res.status(200).json({
			message: 'product image updated',
			data: updatedProduct,
		});
	} catch (error) {
		next(error);
	}
};

export const deleteSupplyProduct = async (req, res, next) => {
	try {
		const { supplierId, productId } = req.params;

		const existingProduct = await prisma.product.findUnique({ where: { productId } });
		if (!existingProduct) {
			return res.status(404).json({ message: 'product not found' });
		}

		if (existingProduct.supplierId !== supplierId) {
			return res.status(403).json({ message: 'product does not belong to this supplier' });
		}

		// Verifikasi pemilik supplier (atau admin)
		await assertSupplierOwnership(req, supplierId);

		await prisma.product.delete({ where: { productId } });

		return res.status(200).json({
			message: 'supply product deleted',
		});
	} catch (error) {
		next(error);
	}
};

export const getSupplierProducts = async (req, res, next) => {
	try {
		const { supplierId } = req.params;

		const supplier = await prisma.supplier.findUnique({ where: { supplierId } });
		if (!supplier) {
			return res.status(404).json({ message: 'supplier not found' });
		}

		// Hanya pemilik supplier (atau admin) yang boleh melihat produknya
		if (req.user?.userId !== supplier.userId && req.user?.role !== 'ADMIN') {
			return res.status(403).json({ message: 'Forbidden: supplier does not belong to you' });
		}

		const products = await prisma.product.findMany({
			where: { supplierId },
			orderBy: { createdAt: 'desc' },
			include: supplierProductInclude,
		});

		return res.status(200).json({ data: products });
	} catch (error) {
		next(error);
	}
};

