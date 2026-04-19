import prisma from '../config/db.js';

// ─── Product Review Management ───────────────────────────────────

export const getProductReviews = async (req, res, next) => {
	try {
		const { productId } = req.params;

		const reviews = await prisma.productReview.findMany({
			where: { productId },
			include: {
				user: {
					select: {
						userId: true,
						name: true,
					},
				},
			},
			orderBy: { createdAt: 'desc' },
		});

		return res.status(200).json({ data: reviews });
	} catch (error) {
		next(error);
	}
};

export const createProductReview = async (req, res, next) => {
	try {
		const { productId, userId, rating, comment } = req.body;

		if (!productId || !userId || rating === undefined) {
			return res.status(400).json({
				message: 'productId, userId, and rating are required',
			});
		}

		if (rating < 1 || rating > 5) {
			return res.status(400).json({ message: 'rating must be between 1 and 5' });
		}

		// Verify product and user exist
		const product = await prisma.product.findUnique({ where: { productId } });
		const user = await prisma.user.findUnique({ where: { userId } });

		if (!product || !user) {
			return res.status(404).json({ message: 'product or user not found' });
		}

		const review = await prisma.productReview.create({
			data: {
				productId,
				userId,
				rating: parseInt(rating),
				comment,
			},
			include: {
				user: {
					select: {
						userId: true,
						name: true,
					},
				},
			},
		});

		return res.status(201).json({
			message: 'product review created successfully',
			data: review,
		});
	} catch (error) {
		next(error);
	}
};

export const updateProductReview = async (req, res, next) => {
	try {
		const { reviewId } = req.params;
		const { rating, comment } = req.body;

		const existingReview = await prisma.productReview.findUnique({ where: { reviewId } });
		if (!existingReview) {
			return res.status(404).json({ message: 'review not found' });
		}

		if (rating !== undefined && (rating < 1 || rating > 5)) {
			return res.status(400).json({ message: 'rating must be between 1 and 5' });
		}

		const review = await prisma.productReview.update({
			where: { reviewId },
			data: {
				...(rating !== undefined && { rating: parseInt(rating) }),
				...(comment !== undefined && { comment }),
			},
			include: {
				user: {
					select: {
						userId: true,
						name: true,
					},
				},
			},
		});

		return res.status(200).json({
			message: 'product review updated successfully',
			data: review,
		});
	} catch (error) {
		next(error);
	}
};

export const deleteProductReview = async (req, res, next) => {
	try {
		const { reviewId } = req.params;

		const existingReview = await prisma.productReview.findUnique({ where: { reviewId } });
		if (!existingReview) {
			return res.status(404).json({ message: 'review not found' });
		}

		await prisma.productReview.delete({ where: { reviewId } });

		return res.status(200).json({ message: 'product review deleted successfully' });
	} catch (error) {
		next(error);
	}
};