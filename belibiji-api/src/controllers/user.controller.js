import prisma from '../config/db.js';
import supabase from '../config/supabase.js';

const userSelect = {
  userId: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  city: true,
  province: true,
  imageUrl: true,
  role: true,
  createdAt: true,
};

const extractFilePathFromUrl = (url) => {
  const storagePath = `/storage/v1/object/public/user_picture/`;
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
      await supabase.storage.from('user_picture').remove([filePath]);
    }
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { userId },
      select: userSelect,
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ data: user });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ data: users });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { name, email, phone, address, city, province } = req.body;
    const imageFile = req.file;

     // Get existing user to check for old image
    const existingUser = await prisma.user.findUnique({
      where: { userId },
      select: { imageUrl: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const data = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(province !== undefined && { province }),
    };

    let imageUrl = existingUser.imageUrl; // Keep existing image by default

    // Handle image upload
    if (imageFile) {
      try {
        // Delete old image if it exists
        if (existingUser.imageUrl) {
          await deleteImageFromSupabase(existingUser.imageUrl);
        }

        // Upload new image
        const fileName = `users/${Date.now()}_${imageFile.originalname}`;
        const { error } = await supabase.storage
          .from('user_picture')
          .upload(fileName, imageFile.buffer, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          return res.status(400).json({ message: `Image upload failed: ${error.message}` });
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('user_picture')
          .getPublicUrl(fileName);

        data.imageUrl = urlData.publicUrl;
      } catch (uploadError) {
        return res.status(400).json({ message: `Image upload error: ${uploadError.message}` });
      }
    }


    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: 'At least one field must be provided',
      });
    }

    const updatedUser = await prisma.user.update({
      where: { userId },
      data,
      select: userSelect,
    });

    return res.status(200).json({
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Email already in use' });
    }
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'User not found' });
    }
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const existingUser = await prisma.user.findUnique({
      where: { userId },
      select: { userId: true, imageUrl: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete profile image if exists
    if (existingUser.imageUrl) {
      await deleteImageFromSupabase(existingUser.imageUrl);
    }

    await prisma.user.delete({
      where: { userId },
    });

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(400).json({
        message: 'User cannot be deleted because related data still exists',
      });
    }
    next(error);
  }
};

export const deleteUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { userId },
      select: { userId: true, imageUrl: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete profile image if exists
    if (existingUser.imageUrl) {
      await deleteImageFromSupabase(existingUser.imageUrl);
    }

    // Delete related data first to avoid foreign key constraints
    // Delete product reviews
    await prisma.productReview.deleteMany({
      where: { userId },
    });

    // Delete donations
    await prisma.donation.deleteMany({
      where: { userId },
    });

    // Delete orders (which will cascade to orderItems and payments)
    const orders = await prisma.order.findMany({
      where: { customerId: userId },
      select: { orderId: true },
    });

    for (const order of orders) {
      // Delete payments first
      await prisma.payment.deleteMany({
        where: { orderId: order.orderId },
      });

      // Delete order items
      await prisma.orderItem.deleteMany({
        where: { orderId: order.orderId },
      });

      // Delete order
      await prisma.order.delete({
        where: { orderId: order.orderId },
      });
    }

    // Delete supplier if exists
    await prisma.supplier.deleteMany({
      where: { userId },
    });

    // Finally delete the user
    await prisma.user.delete({
      where: { userId },
    });

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'User not found' });
    }
    next(error);
  }
};

export default { getUser, getAllUsers, updateUser, deleteUser, deleteUserById };