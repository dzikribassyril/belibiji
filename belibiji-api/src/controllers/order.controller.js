import prisma from '../config/db.js';
import snap from '../config/snap.js';

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const orderInclude = {
	customer: {
		select: {
			userId: true,
			name: true,
			email: true,
			phone: true,
		},
	},
	orderItems: {
		include: {
			product: {
				include: {
					supplier: { select: { farmName: true } },
					variety: { select: { name: true } },
				},
			},
			review: true,
		},
	},
	payment: {
		select: {
			paymentId: true,
			paymentMethod: true,
			paymentStatus: true,
			transactionReference: true,
			paymentDate: true,
		},
	},
};
const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
export const getOrders = async (req, res, next) => {
	try {
		const orders = await prisma.order.findMany({
			include: orderInclude,
			orderBy: { createdAt: 'desc' },
		});

		return res.status(200).json({ data: orders });
	} catch (error) {
		next(error);
	}
};

export const getOrderById = async (req, res, next) => {
	try {
		const { orderId } = req.params;
        const userId = req.user?.userId;
		const order = await prisma.order.findUnique({
			where: { orderId },
			include: orderInclude,
		});

		if (!order) {
			return res.status(404).json({ message: 'order not found' });
		}
        if(order.customerId !== userId && req.user?.role !== 'ADMIN'){
            return res.status(403).json({ message: 'Forbidden: You can only access your own order' });
        }

		return res.status(200).json({ data: order });
	} catch (error) {
		next(error);
	}
};

export const getOrdersByCustomer = async (req, res, next) => {
    try {
        const { customerId } = req.params;
        const userId = req.user?.userId;

        // User hanya boleh melihat order miliknya sendiri
        if (customerId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden: You can only access your own orders' });
        }

        const orders = await prisma.order.findMany({
			where: { customerId },
			include: orderInclude,
			orderBy: { createdAt: 'desc' },
		});

        return res.status(200).json({ data: orders });
    } catch (error) {
        next(error);
    }
}

export const createOrder = async (req, res, next) => {
	try {
		const { items, shippingAddress, shippingCost } = req.body;
		const userId = req.user?.userId;

		// Validate required fields
		if (!userId) {
			return res.status(401).json({ message: 'unauthorized' });
		}

		if (!items || !Array.isArray(items) || items.length === 0) {
			return res.status(400).json({ message: 'items must be a non-empty array' });
		}

		if (!shippingAddress) {
			return res.status(400).json({ message: 'shippingAddress is required' });
		}

		// Validate quantities
		if (!items.every(item => Number.isInteger(item.quantity) && item.quantity > 0)) {
			return res.status(400).json({ message: 'all item quantities must be positive integers' });
		}

		// Validate shippingCost
		const parsedShippingCost = Number(shippingCost);
		if (!parsedShippingCost || parsedShippingCost <= 0) {
			return res.status(400).json({ message: 'shippingCost must be a positive number' });
		}

		// Verify customer exists
		const customer = await prisma.user.findUnique({ where: { userId } });
		if (!customer) {
			return res.status(404).json({ message: 'customer not found' });
		}

		// Use transaction to ensure atomicity
		const result = await prisma.$transaction(async (tx) => {
			let totalPrice = 0;
			const orderItemsData = [];

			// Verify products, check stock, and calculate total
			for (const item of items) {
				const product = await tx.product.findUnique({ where: { productId: item.productId } });
				if (!product) {
					throw new Error(`product ${item.productId} not found`);
				}

				const itemPrice = parseFloat(product.price) * item.quantity;
				totalPrice += itemPrice;

				orderItemsData.push({
					productId: item.productId,
					quantity: item.quantity,
					price: product.price,
				});
			}

			// Kurangi stok ATOMIK (verifikasi + decrement dalam satu statement)
			for (const item of items) {
				const updated = await tx.product.updateMany({
					where: { productId: item.productId, status: 'ready', quantity: { gte: item.quantity } },
					data: { quantity: { decrement: item.quantity } },
				});
				if (updated.count === 0) {
					throw new Error(`insufficient stock for product ${item.productId}`);
				}
			}

			totalPrice += parsedShippingCost;

			// Create order
			const order = await tx.order.create({
				data: {
					customerId: userId,
					totalPrice: parseFloat(totalPrice),
					shippingAddress,
					shippingCost: parsedShippingCost,
					orderStatus: 'pending',
					orderItems: {
						create: orderItemsData,
					},
				},
				include: orderInclude,
			});

			// Create payment record
			const payment = await tx.payment.create({
				data: {
					orderId: order.orderId,
					paymentMethod: 'snap',
					paymentStatus: 'pending',
				},
			});

			// Update payment with transaction reference
			await tx.payment.update({
				where: { paymentId: payment.paymentId },
				data: { transactionReference: `ORDER-${order.orderId}` },
			});

			return { order, payment };
		});

		// Generate Midtrans transaction (outside transaction)
		const baseUrl = (process.env.BASE_URL || process.env.BASE_URL_NGROK || 'http://localhost:5000').replace(/\/+$/, '');
		const appUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
		// Susun item_details dengan konsistensi rounding:
		// jumlah semua item_details harus === gross_amount, kalau tidak Midtrans menolak.
		const grossAmount = Math.round(result.order.totalPrice);
		const itemDetails = result.order.orderItems.map((item) => ({
			id: item.productId,
			price: Math.round(parseFloat(item.price)),
			quantity: item.quantity,
			name: `Product ${item.productId}`,
		}));
		itemDetails.push({
			id: 'SHIPPING',
			price: Math.round(parsedShippingCost),
			quantity: 1,
			name: 'Shipping Cost',
		});
		const itemDetailsSum = itemDetails.reduce((sum, detail) => sum + detail.price * detail.quantity, 0);
		if (itemDetailsSum !== grossAmount && itemDetails.length > 1) {
			itemDetails[0].price += grossAmount - itemDetailsSum;
		}

		const midtransParameter = {
			transaction_details: {
				order_id: `ORDER-${result.order.orderId}`,
				gross_amount: grossAmount,
			},
			customer_details: {
				first_name: customer.name || 'Customer',
				email: customer.email || '',
				phone: customer.phone || '',
			},
			notification_url: `${baseUrl}/api/v1/midtrans/notification`,
			finish_redirect_url: `${appUrl}/order/${result.order.orderId}?status=success`,
			unfinish_redirect_url: `${appUrl}/order/${result.order.orderId}?status=pending`,
			error_redirect_url: `${appUrl}/order/${result.order.orderId}?status=error`,
			item_details: itemDetails,
			callbacks: {
				finish: `${appUrl}/order/finish`,
				error: `${appUrl}/order/finish`,
				pending: `${appUrl}/order/finish`,
			}
		};

		console.log('🔗 Midtrans Redirect URLs:', {
			finish_redirect_url: midtransParameter.finish_redirect_url,
			unfinish_redirect_url: midtransParameter.unfinish_redirect_url,
			error_redirect_url: midtransParameter.error_redirect_url,
			notification_url: midtransParameter.notification_url,
		});

		const midtransTransaction = await snap.createTransaction(midtransParameter);
		await prisma.payment.update({
			where: { paymentId: result.payment.paymentId },
			data: { transactionReference: `ORDER-${result.order.orderId}`, snapToken: midtransTransaction.token, snapRedirectUrl: midtransTransaction.redirect_url },
		}).catch((error) => {
			console.error('Payment token could not be saved; reconciliation required:', result.order.orderId, error.message);
		});

		return res.status(201).json({
			message: 'order created successfully',
			data: {
				order: result.order,
				payment: {
					token: midtransTransaction.token,
					redirectUrl: midtransTransaction.redirect_url,
				},
			},
		});
	} catch (error) {
		next(error);
	}
};

export const updateOrderStatus = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const { orderStatus } = req.body;

        if (!orderStatus) {
            return res.status(400).json({ message: 'orderStatus is required' });
        }
        if (!ORDER_STATUSES.includes(orderStatus)) {
            return res.status(400).json({
                message: `orderStatus must be one of: ${ORDER_STATUSES.join(', ')}`,
            });
        }

        const existingOrder = await prisma.order.findUnique({
            where: { orderId },
            include: { orderItems: true, payment: true },
        });
        if (!existingOrder) {
            return res.status(404).json({ message: 'order not found' });
        }

        if (orderStatus === 'cancelled') {
            if (existingOrder.orderStatus === 'cancelled') {
                return res.status(200).json({ message: 'order already cancelled', data: existingOrder });
            }
            return cancelOrder(req, res, next);
        }
        if (existingOrder.orderStatus === 'cancelled' ||
            (['confirmed', 'processing', 'shipped', 'delivered'].includes(orderStatus) && existingOrder.payment?.paymentStatus !== 'paid')) {
            return res.status(409).json({ message: 'Order status is incompatible with its payment status' });
        }

        const order = await prisma.order.update({
            where: { orderId },
            data: { orderStatus },
            include: orderInclude,
        });

        return res.status(200).json({
            message: 'order status updated successfully',
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteOrder = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const userId = req.user?.userId;

        const existingOrder = await prisma.order.findUnique({ where: { orderId }, include: { payment: true } });
        if (!existingOrder) {
            return res.status(404).json({ message: 'order not found' });
        }
        if(existingOrder.customerId !== userId && req.user?.role !== 'ADMIN'){
            return res.status(403).json({ message: 'Forbidden: You can only access your own order' });
        }
        if (existingOrder.orderStatus !== 'cancelled' || !['failed', 'cancelled', 'expired'].includes(existingOrder.payment?.paymentStatus)) {
            return res.status(409).json({ message: 'Cancel an unpaid order before deleting it' });
        }
        await prisma.$transaction(async (tx) => {
            await tx.orderItem.deleteMany({ where: { orderId } });
            await tx.payment.deleteMany({ where: { orderId } });
            await tx.order.delete({ where: { orderId } });
        });

        return res.status(200).json({ message: 'order deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const getOrderPaymentToken = async (req, res, next) => {
	try {
		const { orderId } = req.params;
    	const userId = req.user?.userId;

		const order = await prisma.order.findUnique({
			where: { orderId },
			include: { payment: true }
		})
		if (!order || !order.payment) {
			return res.status(404).json({ message: 'order not found' });
		}
		// Hanya user yang membeli atau admin yang bisa akses
		if (order.customerId !== userId && req.user?.role !== 'ADMIN') {
			return res.status(403).json({ message: 'Forbidden: You can only access your own order' });
		}
		if (order.payment.paymentStatus !== 'pending') {
            return res.status(400).json({ message: `Payment is already ${order.payment.paymentStatus}` });
        }

        const createdAt = new Date(order.createdAt);
        const now = new Date();
        const diffHours = (now - createdAt) / (1000 * 60 * 60);

        if (diffHours > 24) {
            return res.status(400).json({ message: 'Payment token has expired; cancel the order and create a new order' });
        }
        if (!order.payment.snapToken) {
            return res.status(409).json({ message: 'Payment token unavailable; cancel the order and create a new order' });
        }

        return res.json({
            data: {
                token: order.payment.snapToken,
                redirect_url: order.payment.snapRedirectUrl,
            }
        });
	} catch (error) {
		next(error)
	}
}

export const cancelOrder = async (req, res, next) => {
	try {
		const {orderId} = req.params;
		const userId = req.user?.userId;

		const order = await prisma.order.findUnique({
            where: { orderId },
            include: { payment: true }  // ✅ Include payment
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // ✅ Check authorization
        if (order.customerId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        // ✅ Only allow cancelling pending orders
        if (!order.payment || order.payment.paymentStatus !== 'pending') {
            return res.status(400).json({
                message: `Cannot cancel order with status: ${order.payment?.paymentStatus || 'unknown'}`
            });
        }

        // Confirm cancellation with Midtrans before releasing reserved stock.
        try {
            await snap.transaction.cancel(`ORDER-${orderId}`);
        } catch (error) {
            console.warn('Midtrans cancellation failed:', error.message);
            return res.status(409).json({ message: 'Payment cancellation could not be confirmed; order remains pending' });
        }

        // Atomic guard: hanya cancel jika pembayaran masih pending (mencegah race dengan webhook).
        // Stok dikembalikan di transaksi yang sama agar tidak hangus.
        await prisma.$transaction(async (tx) => {
            const cancelledPayments = await tx.payment.updateMany({
                where: { orderId, paymentStatus: 'pending' },
                data: { paymentStatus: 'cancelled' }
            });
            if (cancelledPayments.count === 0) {
                throw new Error('PAYMENT_NOT_PENDING');
            }
            const items = await tx.orderItem.findMany({ where: { orderId } });
            for (const item of items) {
                await tx.product.update({
                    where: { productId: item.productId },
                    data: { quantity: { increment: item.quantity } },
                });
            }
            await tx.order.update({
                where: { orderId, orderStatus: { not: 'cancelled' } },
                data: { orderStatus: 'cancelled' }
            });
        }).catch((txError) => {
            if (txError.message === 'PAYMENT_NOT_PENDING') {
                const conflictError = new Error('Order is already being processed and cannot be cancelled');
                conflictError.statusCode = 409;
                throw conflictError;
            }
            throw txError;
        });

        // ✅ Fetch updated order dengan includes
        const cancelledOrder = await prisma.order.findUnique({
            where: { orderId },
            include: orderInclude  // ✅ Return full order object
        });

        return res.status(200).json({
            message: 'Order cancelled successfully',
            data: cancelledOrder  // ✅ Sekarang return order object
        });

	} catch (error) {
		next(error)
	}
}
