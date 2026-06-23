import prisma from '../config/db.js';


// ─── Statistics and Analytics ───────────────────────────────────

export const getMarketplaceStats = async (req, res, next) => {
	try {
		const totalProducts = await prisma.product.count();
		const totalOrders = await prisma.order.count();
		const totalOrderValue = await prisma.order.aggregate({
			_sum: { totalPrice: true },
		});

		const averageRating = await prisma.productReview.aggregate({
			_avg: { rating: true },
		});

		return res.status(200).json({
			data: {
				totalProducts,
				totalOrders,
				totalOrderValue: totalOrderValue._sum.totalPrice || 0,
				averageRating: averageRating._avg.rating || 0,
			},
		});
	} catch (error) {
		next(error);
	}
};
