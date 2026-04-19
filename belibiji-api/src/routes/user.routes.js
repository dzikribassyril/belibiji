import express from 'express';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import { getUser, getAllUsers, updateUser, deleteUser } from '../controllers/user.controller.js';
import upload from '../middleware/upload.middleware.js';

const userRouter = express.Router();

/**
 * @swagger
 * /api/v1/user:
 *   get:
 *     tags: [Users]
 *     summary: Get current authenticated user data
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   patch:
 *     tags: [Users]
 *     summary: Update current authenticated user data
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateRequest'
 *     responses:
 *       200:
 *         description: User updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageUserResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Conflict
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     tags: [Users]
 *     summary: Delete current authenticated user account
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiMessage'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
userRouter.get('/', authenticate, getUser);
userRouter.patch('/', authenticate,upload.single('imageFile'), updateUser);
userRouter.delete('/', authenticate, deleteUser);

/**
 * @swagger
 * /api/v1/user/admin:
 *   get:
 *     tags: [Users]
 *     summary: Get all users (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User list retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
userRouter.get('/admin', authenticate, authorizeAdmin, getAllUsers);

export default userRouter;
