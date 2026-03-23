import prisma from '../config/db.js';

export const applySupplier = async (req, res, next) => {
	try {
		const { farmName, farmLocation } = req.body;

		if (!farmName || !farmLocation) {
			return res.status(400).json({
				message: 'farmName and farmLocation are required',
			});
		}

		const supplier = await prisma.supplier.create({
			data: {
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

export const getPendingSuppliers = async (req, res, next) => {
	try {
		const suppliers = await prisma.supplier.findMany({
			where: { verificationStatus: 'pending' },
			orderBy: { createdAt: 'desc' },
		});

		return res.status(200).json({ data: suppliers });
	} catch (error) {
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

		const supplier = await prisma.supplier.findUnique({ where: { supplierId } });
		if (!supplier) {
			return res.status(404).json({ message: 'supplier not found' });
		}

		if (supplier.verificationStatus !== 'verified') {
			return res.status(400).json({
				message: 'supplier must be verified before creating product supply',
			});
		}

		const product = await prisma.product.create({
			data: {
				supplierId,
				varietyId,
				warehouseId,
				productName,
				category,
				price,
				quantity,
				imageUrl,
				description,
			},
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

		const updatedProduct = await prisma.product.update({
			where: { productId },
			data: {
				...(varietyId !== undefined && { varietyId }),
				...(warehouseId !== undefined && { warehouseId }),
				...(productName !== undefined && { productName }),
				...(category !== undefined && { category }),
				...(price !== undefined && { price }),
				...(quantity !== undefined && { quantity }),
				...(imageUrl !== undefined && { imageUrl }),
				...(description !== undefined && { description }),
			},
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

		const updatedProduct = await prisma.product.update({
			where: { productId },
			data: { imageUrl },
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

		const products = await prisma.product.findMany({
			where: { supplierId },
			orderBy: { createdAt: 'desc' },
		});

		return res.status(200).json({ data: products });
	} catch (error) {
		next(error);
	}
};

