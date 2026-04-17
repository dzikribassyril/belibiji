import prisma from '../config/db.js';

const productInclude = {
	supplier: {
		select: {
			supplierId: true,
			farmName: true,
			farmLocation: true,
		},
	},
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
	reviews: {
		select: {
			reviewId: true,
			userId: true,
			rating: true,
			comment: true,
			createdAt: true,
		},
	},
};

export const getProducts = async (req, res , next) => {
    try {
        const { supplierId, varietyId, category, search } = req.query;

		const where = {
			...(supplierId && { supplierId }),
			...(varietyId && { varietyId }),
			...(category && { category }),
			...(search && {
				productName: { contains: search, mode: 'insensitive' },
			}),
		};

        const [products, total] = await Promise.all([
			prisma.product.findMany({
				where,
				include: productInclude,
				orderBy: { createdAt: 'desc' },
			}),
			prisma.product.count({ where }),
		]);

		return res.status(200).json({ total, data: products });

    } catch (error) {
        next(error)
    }
}

export const getProductById = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const product = await prisma.product.findUnique({
            where:{productId},
			include: productInclude,
        });
        if (!product){
            return res.status(404).json({
                message: 'product not found'
            })
        }
		return res.status(200).json({ data: product });
    } catch (error) {
        next(error)
    }
}

export const createProduct = async (req, res, next)=>{
    try {
        const { supplierId, varietyId, warehouseId, productName, category, price, quantity, imageUrl, description } = req.body;

        if (!supplierId || !varietyId || !warehouseId || !productName || !category || !price || quantity === undefined) {
			return res.status(400).json({
				message: 'supplierId, varietyId, warehouseId, productName, category, price, and quantity are required',
			});
		}
        if(price<=0){
            return res.status(400).json({message:'price cannot be 0 or less'})
        }
        const supplier = await prisma.supplier.findUnique({ where: { supplierId } });
		const variety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		const warehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });

        if (!supplier || !variety || !warehouse) {
			return res.status(404).json({ message: 'supplier, variety, or warehouse not found' });
		}
        const product = await prisma.product.create({
			data: {
				supplierId,
				varietyId,
				warehouseId,
				productName,
				category,
				price: parseFloat(price),
				quantity: parseInt(quantity),
				imageUrl,
				description,
			},
			include: productInclude,
		});

        return res.status(201).json({
            message: 'product created successfully',
            data: product
        });
    } catch (error) {
        next(error)
    }
}
export const updateProduct = async (req,res,next)=>{
    try {
        const { productId } = req.params;
		const { productName, category, price, quantity, imageUrl, description } = req.body;

		const existingProduct = await prisma.product.findUnique({ where: { productId } });

		if (!existingProduct) {
			return res.status(404).json({ message: 'product not found' });
		}
		let parsedPrice;
		if (price !== undefined) {
			parsedPrice = parseFloat(price);
			if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
				return res.status(400).json({ message: 'price must be greater than 0' });
			}
		}

		let parsedQuantity;
		if (quantity !== undefined) {
			parsedQuantity = parseInt(quantity, 10);
			if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
				return res.status(400).json({ message: 'quantity cannot be less than 0' });
			}
		}

        const product = await prisma.product.update({
			where: { productId },
			data: {
				...(productName !== undefined && { productName }),
				...(category !== undefined && { category }),
				...(price !== undefined && { price: parsedPrice }),
				...(quantity !== undefined && { quantity:parsedQuantity }),
				...(imageUrl !== undefined && { imageUrl }),
				...(description !== undefined && { description }),
			},
			include: productInclude,
		});

        return res.status(200).json({
			message: 'product updated successfully',
			data: product,
		});
    } catch (error) {
        next(error)
    }
}

export const deleteProduct = async(req,res,next)=>{
    try {
        const {productId}  = req.params

        const existingProduct = await prisma.product.findUnique({ where: { productId } });
		if (!existingProduct) {
			return res.status(404).json({ message: 'product not found' });
		}

		await prisma.product.delete({ where: { productId } });

		return res.status(200).json({ message: 'product deleted successfully' });
    } catch (error) {
        next(error)
    }
}