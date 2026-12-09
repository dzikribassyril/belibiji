import prisma from '../config/db.js';

export const authorizeProductOwner = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { productId: req.params.productId },
      select: { supplier: { select: { userId: true } } },
    });
    if (req.user.role !== 'ADMIN' && product.supplier.userId !== req.user.userId) {
      return res.status(403).json({ message: 'produk ini bukan pemilik user tsb' });
    }
    next();
  } catch (error) {
    next(error);
  }
};
