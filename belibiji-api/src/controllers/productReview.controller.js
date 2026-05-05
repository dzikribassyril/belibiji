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
				orderItem: {
					select: {
						orderItemId: true,
						orderId: true,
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

export const getReview = async(req,res,next) => {
	try {
		const {orderItemId} = req.params;
		const userId = req.user?.userId;

		if (!orderItemId || !userId) {
			return res.status(400).json({
				message: 'orderItemId is required',
			});
		}

		const review = await prisma.productReview.findFirst({
			where: {
				orderItemId,
				userId,
			},
			include: {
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
		});

		if (!review) {
			return res.status(404).json({
				message: 'review not found',
			});
		}

		return res.status(200).json({
			data: review,
		});
	} catch (error) {
		next(error);
	}
};

export const createProductReview = async (req, res, next) => {
	try {
		const { orderItemId } = req.body;
		const { rating, comment } = req.body;
		const userId = req.user?.userId;
		
		if (!orderItemId || !userId || rating === undefined) {
			return res.status(400).json({
				message: 'orderItemId, productId and rating are required',
			});
		}

		const parsedRating = Number(rating);
		if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
			return res.status(400).json({ message: 'rating must be an integer between 1 and 5' });
		}

		// Verify orderItem exists and user owns it
		const orderItem = await prisma.orderItem.findFirst({
			where: {
				orderItemId,
				order: {
					customerId: userId,
					orderStatus: 'delivered',
					payment: {
						paymentStatus: 'paid',
					},
				},
			},
			select: { orderItemId: true, productId: true },
		});

		if (!orderItem) {
			return res.status(403).json({
				message: 'only customers who purchased and received this item can review it',
			});
		}

		// Check if review already exists for this orderItem
		const existingReview = await prisma.productReview.findFirst({
			where: { orderItemId },
		});

		if (existingReview) {
			return res.status(400).json({
				message: 'you have already reviewed this order item',
			});
		}

		const review = await prisma.productReview.create({
			data: {
				orderItemId,
				productId: orderItem.productId,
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
				orderItem: {
					select: {
						orderItemId: true,
						orderId: true,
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

		const userId = req.user?.userId;
		if (!userId || existingReview.userId !== userId) {
			return res.status(403).json({ message: 'forbidden: not your review' });
		}

		let parsedRating;
		if (rating !== undefined) {
			parsedRating = Number(rating);
			if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
				return res
					.status(400)
					.json({ message: 'rating must be an integer between 1 and 5' });
			}
		}

		const review = await prisma.productReview.update({
			where: { reviewId },
			data: {
				...(rating !== undefined && { rating: parsedRating }),
				...(comment !== undefined && { comment }),
			},
			include: {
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

		const userId = req.user?.userId;
		if (!userId || existingReview.userId !== userId) {
			return res.status(403).json({ message: 'forbidden: not your review' });
		}

		await prisma.productReview.delete({ where: { reviewId } });

		return res.status(200).json({ message: 'product review deleted successfully' });
	} catch (error) {
		next(error);
	}
};