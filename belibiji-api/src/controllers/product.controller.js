import prisma from '../config/db.js';
import supabase from '../config/supabase.js';
import { sanitizeFileName } from '../middleware/upload.middleware.js';

const productStatuses = ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'];

const isValidProductStatus = (status) => productStatuses.includes(status);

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
			imageUrl: true,
			createdAt: true,
			user: {
				select: {
					userId: true,
					name: true,
				},
			},
			orderItem: {
				select: {
					orderItemId: true,
					orderId: true,
				},
			},
		},
	},
};

const extractFilePathFromUrl = (url) => {
    const storagePath = `/storage/v1/object/public/gambar_product/`;
    const index = url.indexOf(storagePath);
    if (index !== -1) {
        return url.substring(index + storagePath.length);
    }
    return null;
};

const deleteImageFromSupabase = async (imageUrl) => {
    if (!imageUrl) return;
    try {
        const filePath = extractFilePathFromUrl(imageUrl);
        if (filePath) {
            await supabase.storage.from('gambar_product').remove([filePath]);
        }
    } catch (error) {
        console.error('Error deleting image:', error);
        // Don't throw error, just log it
    }
};

const parseInteger = (value, fallback) => {
	const parsed = Number.parseInt(value, 10);
	return Number.isFinite(parsed) ? parsed : fallback;
};


export const getProducts = async (req, res , next) => {
    try {
        const { supplierId, varietyId, category, search, status } = req.query;

		if (status && !isValidProductStatus(status)) {
			return res.status(400).json({ message: 'invalid product status' });
		}

		const where = {
			...(supplierId && { supplierId }),
			...(varietyId && { varietyId }),
			...(category && { category }),
			...(status && { status }),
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
		const { supplierId, varietyId, warehouseId, productName, category, status, price, quantity, description } = req.body;
		const imageFile = req.file;
        if (!supplierId || !varietyId || !warehouseId || !productName || !category || !price || quantity === undefined) {
			return res.status(400).json({
				message: 'supplierId, varietyId, warehouseId, productName, category, price, and quantity are required',
			});
		}
		if (status !== undefined && !isValidProductStatus(status)) {
			return res.status(400).json({ message: 'invalid product status' });
		}
        if(price<=0){
            return res.status(400).json({message:'price cannot be 0 or less'})
        }

		if(parseInt(quantity) < 0){
            return res.status(400).json({message:'quantity cannot be negative'})
        }
        const supplier = await prisma.supplier.findUnique({ where: { supplierId } });
		const variety = await prisma.seedVariety.findUnique({ where: { varietyId } });
		const warehouse = await prisma.warehouse.findUnique({ where: { warehouseId } });

        if (!supplier || !variety || !warehouse) {
			return res.status(404).json({ message: 'supplier, variety, or warehouse not found' });
		}

		let uploadImageUrl = null;
		if (imageFile) {
			try {
				const fileName = `products/${sanitizeFileName(imageFile.originalname)}`;
				const { data, error } = await supabase.storage
				.from('gambar_product') // Your bucket name
				.upload(fileName, imageFile.buffer, {
					cacheControl: '3600',
					upsert: false,
				});

				if (error) {
				return res.status(400).json({ message: `Image upload failed: ${error.message}` });
				}

				// Get public URL
				const { data: urlData } = supabase.storage.from('gambar_product').getPublicUrl(fileName);

				uploadImageUrl = urlData.publicUrl;
			} catch (uploadError) {
				return res.status(400).json({ message: `Image upload error: ${uploadError.message}` });
			}
		}

        const product = await prisma.product.create({
			data: {
				supplierId,
				varietyId,
				warehouseId,
				productName,
				category,
				status: status ?? 'requested',
				price: parseFloat(price),
				quantity: parseInt(quantity),
				imageUrl: uploadImageUrl,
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
		const { productName, category, status, price, quantity, description } = req.body;
		const imageFile =req.file;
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

		if (status !== undefined && !isValidProductStatus(status)) {
			return res.status(400).json({ message: 'invalid product status' });
		}

		let imageUrl = existingProduct.imageUrl; // Keep existing image by default

        // Handle new image upload
        if (imageFile) {
            try {
                // Delete old image if it exists
                if (existingProduct.imageUrl) {
                    await deleteImageFromSupabase(existingProduct.imageUrl);
                }

                // Upload new image
                const fileName = `products/${sanitizeFileName(imageFile.originalname)}`;
                const { data, error } = await supabase.storage
                    .from('gambar_product')
                    .upload(fileName, imageFile.buffer, {
                        cacheControl: '3600',
                        upsert: false,
                    });

                if (error) {
                    return res.status(400).json({ message: `Image upload failed: ${error.message}` });
                }

                // Get public URL
                const { data: urlData } = supabase.storage
                    .from('gambar_product')
                    .getPublicUrl(fileName);

                imageUrl = urlData.publicUrl;
            } catch (uploadError) {
                return res.status(400).json({ message: `Image upload error: ${uploadError.message}` });
            }
        }

        const product = await prisma.product.update({
			where: { productId },
			data: {
				...(productName !== undefined && { productName }),
				...(category !== undefined && { category }),
				...(status !== undefined && { status }),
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

		if (existingProduct.imageUrl) {
            await deleteImageFromSupabase(existingProduct.imageUrl);
        }

		await prisma.product.delete({ where: { productId } });

		return res.status(200).json({ message: 'product deleted successfully' });
    } catch (error) {
        next(error)
    }
}

export const getPopularProducts = async (req, res, next) => {
	try {
		const minRatingRaw = req.query.minRating;
		const limitRaw = req.query.limit;
		const offsetRaw = req.query.offset;

		const minRating = minRatingRaw === undefined ? 0 : Number(minRatingRaw);
		if (!Number.isFinite(minRating) || minRating < 0 || minRating > 5) {
			return res.status(400).json({ message: 'minRating must be between 0 and 5' });
		}

		const limit = parseInteger(limitRaw, 10);
		if (!Number.isFinite(limit) || limit < 1 || limit > 100) {
			return res.status(400).json({ message: 'limit must be between 1 and 100' });
		}

		const offset = parseInteger(offsetRaw, 0);
		if (!Number.isFinite(offset) || offset < 0) {
			return res.status(400).json({ message: 'offset must be 0 or greater' });
		}

		const popularProducts = await prisma.$queryRaw`
			SELECT
				product_id AS "productId",
				product_name AS "productName",
				image_url AS "imageUrl",
				category,
				price,
				total_bought AS "totalBought",
				avg_rating AS "avgRating",
				review_count AS "reviewCount"
			FROM popular_products
			WHERE avg_rating >= ${minRating}
			ORDER BY total_bought DESC, avg_rating DESC
			LIMIT ${limit} OFFSET ${offset};
		`;

		const normalizedProducts = popularProducts.map((product) => ({
			...product,
			totalBought: typeof product.totalBought === 'bigint' ? Number(product.totalBought) : product.totalBought,
			reviewCount: typeof product.reviewCount === 'bigint' ? Number(product.reviewCount) : product.reviewCount,
		}));

		return res.status(200).json({
			data: normalizedProducts,
		});
	} catch (error) {
		next(error);
	}
};