import prisma from '../config/db.js';
import supabase from '../config/supabase.js';
import { certificationPublicSelect, assertCertificationPublishable, resetCertificationReview, withProductLock } from '../services/certificationService.js';
import { sanitizeFileName } from '../middleware/upload.middleware.js';

const productStatuses = ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'];
const publicStatuses = ['ready', 'out_of_stock'];

const isValidProductStatus = (status) => productStatuses.includes(status);

export const addProductImage = async (req, res, next) => {
  try {
    const { imageUrl, imageType, displayOrder = 0 } = req.body;
    if (typeof imageUrl !== 'string' || !/^https:\/\//i.test(imageUrl) || !['hasil tanaman', 'kemasan', 'benih'].includes(imageType) || !Number.isInteger(displayOrder) || displayOrder < 0) return res.status(400).json({ message: 'Invalid image details' });
    const product = await prisma.product.findUnique({ where: { productId: req.params.productId }, select: { productId: true } });
    if (!product) return res.status(404).json({ message: 'product not found' });
    const image = await prisma.productImage.create({ data: { productId: product.productId, imageUrl, imageType, displayOrder } });
    return res.status(201).json({ data: image });
  } catch (error) { next(error); }
};

const productInclude = {
	images: { orderBy: { displayOrder: 'asc' } },
	certification: { select: certificationPublicSelect },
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


export const getProducts = async (req, res, next) => {
	try {
		const SORT_DIRECTIONS = ['asc', 'desc'];
		const SORT_FIELDS = ['terbaru', 'nama'];
		const PRODUCTS_PER_PAGE = 50;

		const parseStrictPositiveInt = (value) => {
			if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
			const parsed = Number(value);
			return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
		};

		const {
			supplierId, varietyId, category, search, status,
			sort, urut,
			page: pageRaw, limit: limitRaw,
		} = req.query;

		if (status && !isValidProductStatus(status)) {
			return res.status(400).json({ message: 'invalid product status' });
		}

		if (sort !== undefined && (typeof sort !== 'string' || !SORT_DIRECTIONS.includes(sort.toLowerCase()))) {
			return res.status(400).json({ message: "sort must be 'asc' or 'desc'" });
		}
		const direction = sort ? sort.toLowerCase() : 'desc';

		if (urut !== undefined && (typeof urut !== 'string' || !SORT_FIELDS.includes(urut.toLowerCase()))) {
			return res.status(400).json({ message: "urut must be 'terbaru' or 'nama'" });
		}
		const sortBy = urut ? urut.toLowerCase() : 'terbaru';

		const page = pageRaw === undefined ? 1 : parseStrictPositiveInt(pageRaw);
		if (page === null) {
			return res.status(400).json({ message: 'page must be a positive integer' });
		}

		const limit = limitRaw === undefined ? PRODUCTS_PER_PAGE : parseStrictPositiveInt(limitRaw);
		if (limit === null || limit > PRODUCTS_PER_PAGE) {
			return res.status(400).json({
				message: `limit must be an integer between 1 and ${PRODUCTS_PER_PAGE}`,
			});
		}
		const skip = (page - 1) * limit;

		const isAdmin = req.user?.role === 'ADMIN';
		const where = {
			...(supplierId && { supplierId }),
			...(varietyId && { varietyId }),
			...(category && { category }),
			status: isAdmin
				? (status || undefined)
				: (status && publicStatuses.includes(status)
					? status
					: { in: status ? [] : publicStatuses }),
			...(search && {
				productName: { contains: search, mode: 'insensitive' },
			}),
		};

		const orderBy = sortBy === 'nama'
			? [{ productName: direction }, { productId: 'asc' }]
			: [{ createdAt: direction }, { productId: 'asc' }];

		const [products, total] = await Promise.all([
			prisma.product.findMany({
				where,
				include: productInclude,
				orderBy,
				skip,
				take: limit,
			}),
			prisma.product.count({ where }),
		]);

		return res.status(200).json({
			total,
			page,
			limit,
			totalPages: Math.ceil(total / limit),
			data: products,
		});
	} catch (error) {
		next(error);
	}
};

export const getProductById = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const product = await prisma.product.findUnique({
            where:{productId},
			include: productInclude,
        });
			if (!product || (req.user?.role !== 'ADMIN' && !publicStatuses.includes(product.status))){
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
		const { supplierId, varietyId, warehouseId, productName, category, status, price, quantity, description, packageQuantity, packageUnit, plantingNote } = req.body;
		if ((packageQuantity || packageUnit) && (!Number.isInteger(Number(packageQuantity)) || Number(packageQuantity) <= 0 || !['butir', 'gram'].includes(packageUnit))) return res.status(400).json({ message: 'Invalid package quantity or unit' });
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
				...(packageQuantity && { packageQuantity: Number(packageQuantity), packageUnit }),
				...(plantingNote && { plantingNote }),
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
		const { productName, category, status, price, quantity, description, packageQuantity, packageUnit, plantingNote } = req.body;
		if ((packageQuantity !== undefined || packageUnit !== undefined) && (!Number.isInteger(Number(packageQuantity)) || Number(packageQuantity) <= 0 || !['butir', 'gram'].includes(packageUnit))) return res.status(400).json({ message: 'Invalid package quantity or unit' });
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

        const product = await withProductLock(prisma, productId, async (tx, current) => {
			const identityChanged = ['productName', 'category'].some((key) => req.body[key] !== undefined && req.body[key] !== current[key]);
			const needsReview = current.certification && identityChanged;
			const nextStatus = status ?? current.status;
			// Changing product identity invalidates the previous document review.
			const finalStatus = needsReview && ['ready', 'out_of_stock'].includes(nextStatus) ? 'requested' : nextStatus;
			assertCertificationPublishable(current.certification, finalStatus);
			return tx.product.update({
				where: { productId },
				data: {
					...(productName !== undefined && { productName }),
					...(category !== undefined && { category }),
					status: finalStatus,
					...(needsReview && { certification: { update: resetCertificationReview } }),
					...(price !== undefined && { price: parsedPrice }),
					...(quantity !== undefined && { quantity: parsedQuantity }),
					...(imageUrl !== undefined && { imageUrl }),
					...(description !== undefined && { description }),
					...(packageQuantity !== undefined && { packageQuantity: Number(packageQuantity), packageUnit }),
					...(plantingNote !== undefined && { plantingNote: plantingNote || null }),
				},
				include: productInclude,
			});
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
				p.product_id AS "productId",
				p.product_name AS "productName",
				p.image_url AS "imageUrl",
				p.category,
				p.price,
				sales.total_bought AS "totalBought",
				COALESCE(reviews.avg_rating, 0) AS "avgRating",
				COALESCE(reviews.review_count, 0) AS "reviewCount"
			FROM products p
			JOIN (
				SELECT oi.product_id, SUM(oi.quantity) AS total_bought
				FROM order_items oi JOIN payments pay ON pay.order_id = oi.order_id
				WHERE pay.payment_status = 'paid'
				GROUP BY oi.product_id
			) sales ON sales.product_id = p.product_id
			LEFT JOIN (
				SELECT product_id, AVG(rating) AS avg_rating, COUNT(*) AS review_count
				FROM product_reviews GROUP BY product_id
			) reviews ON reviews.product_id = p.product_id
			WHERE COALESCE(reviews.avg_rating, 0) >= ${minRating} AND p.status IN ('ready', 'out_of_stock')
			ORDER BY sales.total_bought DESC, COALESCE(reviews.avg_rating, 0) DESC, p.product_id
			LIMIT ${limit} OFFSET ${offset};
		`;

		const certificates = await prisma.product.findMany({ where: { productId: { in: popularProducts.map((product) => product.productId) } }, select: { productId: true, certification: { select: certificationPublicSelect } } });
		const certificateMap = new Map(certificates.map((product) => [product.productId, product.certification]));
		const normalizedProducts = popularProducts.map((product) => ({
			...product,
			certification: certificateMap.get(product.productId) ?? null,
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
