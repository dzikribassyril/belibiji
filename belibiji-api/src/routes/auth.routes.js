import Router from 'express';
import { signUp ,signIn} from '../controllers/auth.controller.js';

const authRouter = Router();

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
 *                   example: user created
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
 *                 token:
 *                   type: string
 *       400:
 *         description: User already exists
 */
authRouter.post('/sign-up',signUp);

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
 *       404:
 *         description: User is not found
 */
authRouter.post('/sign-in',signIn);

export default authRouter;