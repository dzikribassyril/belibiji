import prisma from '../config/db.js';

const userSelect = {
  userId: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  city: true,
  province: true,
  role: true,
  createdAt: true,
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

    const data = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(province !== undefined && { province }),
    };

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
      select: { userId: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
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

export default { getUser, getAllUsers, updateUser, deleteUser };