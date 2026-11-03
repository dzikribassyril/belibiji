import Router from 'express';
import { signUp ,signIn, verifyEmail, resendVerification, changePassword, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import rateLimit from '../middleware/rateLimit.middleware.js';

const authRouter = Router();

// Rate limiter: brute-force & email-flood protection
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Terlalu banyak percobaan, coba lagi dalam beberapa menit' });
const passwordOpsLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: 'Terlalu banyak permintaan reset/verifikasi, coba lagi dalam satu jam' });

/**
 * @swagger
 * /api/v1/auth/sign-up:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new customer account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, phone, address, city, province]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Dzikri Maulana
 *               email:
 *                 type: string
 *                 format: email
 *                 example: dzikri@example.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: rahasia123
 *               phone:
 *                 type: string
 *                 example: "081234567890"
 *               address:
 *                 type: string
 *                 example: Jl. Merdeka No. 10
 *               city:
 *                 type: string
 *                 example: Bandung
 *               province:
 *                 type: string
 *                 example: Jawa Barat
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User created! Please check your email to verify your account.
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       format: email
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: User already exists
 */
authRouter.post('/sign-up',authLimiter,signUp);

/**
 * @swagger
 * /api/v1/auth/sign-in:
 *   post:
 *     tags: [Auth]
 *     summary: Login and get access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: dzikri@example.com
 *               password:
 *                 type: string
 *                 example: rahasia123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: login successful
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       format: email
 *                     name:
 *                       type: string
 *                 token:
 *                   type: string
 *       401:
 *         description: Password is incorrect
 *       403:
 *         description: Email not verified
 *       404:
 *         description: User is not found
 */
authRouter.post('/sign-in',authLimiter,signIn);

/**
 * @swagger
 * /api/v1/auth/verify-email:
 *   get:
 *     tags: [Auth]
 *     summary: Verify user email by token
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification token sent to email
 *     responses:
 *       302:
 *         description: Redirect to frontend verification page
 */
authRouter.get('/verify-email', verifyEmail);

/**
 * @swagger
 * /api/v1/auth/resend-verification:
 *   post:
 *     tags: [Auth]
 *     summary: Resend verification email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: dzikri@example.com
 *     responses:
 *       200:
 *         description: Verification email resent
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Verification email resent successfully.
 *       404:
 *         description: User not found or already verified
 */
authRouter.post('/resend-verification', passwordOpsLimiter, resendVerification);

/**
 * @swagger
 * /api/v1/auth/change-password:
 *   patch:
 *     tags: [Auth]
 *     summary: Change current user password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword, confirmPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 example: oldPassword123
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *                 example: newPassword123
 *               confirmPassword:
 *                 type: string
 *                 example: newPassword123
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized or current password incorrect
 *       404:
 *         description: User not found
 */
authRouter.patch('/change-password', authenticate, changePassword);

/**
 * @swagger
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request password reset email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: dzikri@example.com
 *     responses:
 *       200:
 *         description: Reset email sent if account exists
 *       400:
 *         description: Validation error
 */
authRouter.post('/forgot-password', passwordOpsLimiter, forgotPassword);

/**
 * @swagger
 * /api/v1/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword, confirmPassword]
 *             properties:
 *               token:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation error or token expired
 */
authRouter.post('/reset-password', resetPassword);

export default authRouter;