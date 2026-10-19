import prisma from '../config/db.js';
import supabase from '../config/supabase.js';
import { analyzeSentiment } from '../services/aiService.js';

const extractReviewFilePath = (url) => {
	if (!url) return null;
	const storagePath = `/storage/v1/object/public/gambar_product/`;
	const index = url.indexOf(storagePath);
	if (index !== -1) {
		return url.substring(index + storagePath.length);
	}
	return null;
};

const deleteReviewImageFromSupabase = async (imageUrl) => {
	if (!imageUrl) return;
	try {
		const filePath = extractReviewFilePath(imageUrl);
		if (filePath) {
			await supabase.storage.from('gambar_product').remove([filePath]);
		}
	} catch (error) {
		console.error('Error deleting review image:', error);
	}
};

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

		// Handle image upload from req.file or req.files or req.body.imageUrl
		const file = req.file || (req.files && req.files.length > 0 ? req.files[0] : null);
		let imageUrl = req.body.imageUrl || null;

		if (file) {
			try {
				const fileName = `reviews/${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;
				const { error: uploadError } = await supabase.storage
					.from('gambar_product')
					.upload(fileName, file.buffer, {
						contentType: file.mimetype,
						cacheControl: '3600',
						upsert: false,
					});

				if (!uploadError) {
					const { data: urlData } = supabase.storage
						.from('gambar_product')
						.getPublicUrl(fileName);
					imageUrl = urlData.publicUrl;
				} else {
					console.error('Failed to upload review image:', uploadError);
				}
			} catch (err) {
				console.error('Error during review image upload:', err);
			}
		}

		const review = await prisma.productReview.create({
			data: {
				orderItemId,
				productId: orderItem.productId,
				userId,
				rating: parseInt(rating),
				comment,
				imageUrl,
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

		const reviewText = typeof comment === 'string' ? comment.trim() : '';
		if (reviewText) {
			analyzeSentiment(reviewText, review.reviewId)
				.then(async (ai) => {
					await prisma.productReview.update({
						where: { reviewId: review.reviewId },
						data: {
							sentiment: ai.sentiment,
							sentimentConfidence: ai.confidence,
							sentimentEmoji: ai.emoji,
							sentimentColor: ai.color,
							sentimentUpdatedAt: new Date(),
						},
					});
				})
				.catch((error) => {
					console.error('AI sentiment failed:', error);
				});
		}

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

		// Handle optional new image upload
		const file = req.file || (req.files && req.files.length > 0 ? req.files[0] : null);
		let imageUrl = req.body.imageUrl !== undefined ? req.body.imageUrl : undefined;

		if (file) {
			try {
				if (existingReview.imageUrl) {
					await deleteReviewImageFromSupabase(existingReview.imageUrl);
				}
				const fileName = `reviews/${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;
				const { error: uploadError } = await supabase.storage
					.from('gambar_product')
					.upload(fileName, file.buffer, {
						contentType: file.mimetype,
						cacheControl: '3600',
						upsert: false,
					});

				if (!uploadError) {
					const { data: urlData } = supabase.storage
						.from('gambar_product')
						.getPublicUrl(fileName);
					imageUrl = urlData.publicUrl;
				}
			} catch (err) {
				console.error('Error updating review image:', err);
			}
		}

		const review = await prisma.productReview.update({
			where: { reviewId },
			data: {
				...(rating !== undefined && { rating: parsedRating }),
				...(comment !== undefined && { comment }),
				...(imageUrl !== undefined && { imageUrl }),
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

		const reviewText = typeof comment === 'string' ? comment.trim() : '';
		if (reviewText) {
			analyzeSentiment(reviewText, review.reviewId)
				.then(async (ai) => {
					await prisma.productReview.update({
						where: { reviewId: review.reviewId },
						data: {
							sentiment: ai.sentiment,
							sentimentConfidence: ai.confidence,
							sentimentEmoji: ai.emoji,
							sentimentColor: ai.color,
							sentimentUpdatedAt: new Date(),
						},
					});
				})
				.catch((error) => {
					console.error('AI sentiment failed:', error);
				});
		}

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

		if (existingReview.imageUrl) {
			await deleteReviewImageFromSupabase(existingReview.imageUrl);
		}

		await prisma.productReview.delete({ where: { reviewId } });

		return res.status(200).json({ message: 'product review deleted successfully' });
	} catch (error) {
		next(error);
	}
};

export const getAllProductReviewsAdmin = async (req, res, next) => {
	try {
		const { productId, userId, sentiment } = req.query;
		const filters = {
			...(productId && { productId }),
			...(userId && { userId }),
			...(sentiment && { sentiment }),
		};

		const reviews = await prisma.productReview.findMany({
			where: filters,
			include: {
				user: {
					select: {
						userId: true,
						name: true,
						email: true,
					},
				},
				product: {
					select: {
						productId: true,
						productName: true,
						category: true,
						status: true,
						imageUrl: true,
						supplierId: true,
					},
				},
				orderItem: {
					select: {
						orderItemId: true,
						orderId: true,
						order: {
							select: {
								orderId: true,
								orderStatus: true,
								createdAt: true,
								customerId: true,
							},
						},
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

export const getProductReviewsForAi = async (req, res, next) => {
	try {
		const { productId } = req.params;
		if (!productId) {
			return res.status(400).json({ message: 'productId is required' });
		}

		const [product, reviews] = await Promise.all([
			prisma.product.findUnique({
				where: { productId },
				select: { productId: true, productName: true },
			}),
			prisma.productReview.findMany({
				where: { productId, comment: { not: null } },
				select: {
					reviewId: true,
					comment: true,
					sentiment: true,
					sentimentConfidence: true,
				},
			}),
		]);

		const payloadReviews = reviews
			.map((review) => ({
				review_id: review.reviewId,
				text: (review.comment || '').trim(),
				sentiment: review.sentiment || undefined,
				confidence: review.sentimentConfidence || undefined,
			}))
			.filter((review) => review.text);

		return res.status(200).json({
			productId,
			productName: product?.productName || null,
			total: payloadReviews.length,
			reviews: payloadReviews,
		});
	} catch (error) {
		next(error);
	}
};

export const analyzeProductReviewSentiment = async (req, res, next) => {
	try {
		const { reviewId } = req.params;
		if (!reviewId) {
			return res.status(400).json({ message: 'reviewId is required' });
		}

		const review = await prisma.productReview.findUnique({
			where: { reviewId },
		});

		if (!review) {
			return res.status(404).json({ message: 'review not found' });
		}

		const reviewText = typeof review.comment === 'string' ? review.comment.trim() : '';
		if (!reviewText) {
			return res.status(400).json({ message: 'review has no comment to analyze' });
		}

		const ai = await analyzeSentiment(reviewText, review.reviewId);
		const updated = await prisma.productReview.update({
			where: { reviewId: review.reviewId },
			data: {
				sentiment: ai.sentiment,
				sentimentConfidence: ai.confidence,
				sentimentEmoji: ai.emoji,
				sentimentColor: ai.color,
				sentimentUpdatedAt: new Date(),
			},
			include: {
				user: {
					select: {
						userId: true,
						name: true,
						email: true,
					},
				},
				product: {
					select: {
						productId: true,
						productName: true,
						category: true,
						status: true,
					},
				},
			},
		});

		return res.status(200).json({
			message: 'sentiment updated successfully',
			data: updated,
		});
	} catch (error) {
		next(error);
	}
};