import prisma from '../config/db.js';
import snap from '../config/snap.js';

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
		const userId = req.user.userId;
		if (!userId || !items || !Array.isArray(items) || items.length === 0 || !shippingAddress || shippingCost === undefined) {
			return res.status(400).json({
				message: 'userId, items (non-empty array), shippingAddress, and shippingCost are required',
			});
		}
		// Verify customer exists
		const customer = await prisma.user.findUnique({ where: { userId: userId } });
		if (!customer) {
			return res.status(404).json({ message: 'customer not found' });
		}


		let totalPrice = 0;
		const orderItemsData = [];

		// Verify products and calculate total
		for (const item of items) {
			const product = await prisma.product.findUnique({ where: { productId: item.productId } });
			if (!product) {
				return res.status(404).json({ message: `product ${item.productId} not found` });
			}

			if (product.quantity < item.quantity) {
				return res.status(400).json({ message: `insufficient stock for product ${item.productId}` });
			}

			const itemPrice = parseFloat(product.price) * item.quantity;
			totalPrice += itemPrice;

			orderItemsData.push({
				productId: item.productId,
				quantity: item.quantity,
				price: product.price,
			});
		}

		totalPrice += parseFloat(shippingCost);

		const order = await prisma.order.create({
			data: {
				customerId: userId,
				totalPrice: parseFloat(totalPrice),
				shippingAddress,
				shippingCost: parseFloat(shippingCost),
				orderStatus: 'pending',
				orderItems: {
					create: orderItemsData,
				},
			},
			include: orderInclude,
		});

		// Create payment record
		const payment = await prisma.payment.create({
			data: {
				orderId: order.orderId,
				paymentMethod: 'snap',
				paymentStatus: 'pending',
			},
		});

		// Generate Midtrans transaction
		const midtransParameter = {
			transaction_details: {
				order_id: `ORDER-${order.orderId}`,  // ✅ Tambah prefix
				gross_amount: Math.round(parseFloat(totalPrice)),
			},
			customer_details: {
				first_name: customer.name || 'Customer',
				email: customer.email || '',
				phone: customer.phone || '',
			},
			item_details: [
				...orderItemsData.map((item, index) => ({
					id: item.productId,
					price: Math.round(parseFloat(item.price)),
					quantity: item.quantity,
					name: `Product ${index + 1}`,
				})),
				{
					id: 'SHIPPING',
					price: Math.round(parseFloat(shippingCost)),
					quantity: 1,
					name: 'Shipping Cost',
				}
			],  // ✅ Tambah shipping sebagai item
		};

		const midtransTransaction = await snap.createTransaction(midtransParameter);

		await prisma.payment.update({
			where: { paymentId: payment.paymentId },
			data: { transactionReference: String(order.orderId) },
		});

		return res.status(201).json({
			message: 'order created successfully',
			data: {
				order,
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

        const existingOrder = await prisma.order.findUnique({ where: { orderId } });
        if (!existingOrder) {
            return res.status(404).json({ message: 'order not found' });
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

        const existingOrder = await prisma.order.findUnique({ where: { orderId } });
        if (!existingOrder) {
            return res.status(404).json({ message: 'order not found' });
        }
        if(existingOrder.customerId !== userId && req.user?.role !== 'ADMIN'){
            return res.status(403).json({ message: 'Forbidden: You can only access your own order' });
        }
        // Delete related order items and payment
        await prisma.orderItem.deleteMany({ where: { orderId } });
        await prisma.payment.deleteMany({ where: { orderId } });
        await prisma.order.delete({ where: { orderId } });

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
		if(!order){
			return res.status(404).json({ message: 'order not found' });
		}
		// Hanya user yang donasi atau admin yang bisa akses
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
            await prisma.order.update({
                where: { orderId },
                data: { orderStatus: 'expired' },
            });
            return res.status(400).json({ message: 'Order has expired, please create a new order' });
        }

        const midtransTransaction = await snap.createTransaction({
            transaction_details: {
                order_id: order.payment.transactionReference,
                gross_amount: order.totalPrice,
            },
        });

        return res.json({
            data: {
                token: midtransTransaction.token,
                redirect_url: midtransTransaction.redirect_url,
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
        if (order.payment.paymentStatus !== 'pending') {
            return res.status(400).json({ 
                message: `Cannot cancel order with status: ${order.payment.paymentStatus}` 
            });
        }
        await prisma.order.update({
            where: { orderId },
            data: { orderStatus: 'cancelled' }
        });
		await prisma.payment.updateMany({
            where: { orderId },
            data: { paymentStatus: 'cancelled' }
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