import { Router } from 'express';
import {
  getCategories,
  getArticles,
  getArticleByIdOrSlug,
  incrementArticleViews,
  toggleArticleLike,
  getQuickGuides,
  getEducationStats,
  createArticle,
  updateArticle,
  deleteArticle,
} from '../controllers/education.controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';
import rateLimit from '../middleware/rateLimit.middleware.js';

const educationRoute = Router();

// ─── Public Routes ──────────────────────────────────────────

/**
 * @swagger
 * /api/v1/education/categories:
 *   get:
 *     tags: [Education]
 *     summary: Get all education categories with article counts
 *     responses:
 *       200:
 *         description: List of categories
 */
educationRoute.get('/categories', getCategories);

/**
 * @swagger
 * /api/v1/education/articles:
 *   get:
 *     tags: [Education]
 *     summary: Get education articles with filter & search
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category slug (e.g. benih-biji, sayuran-horti)
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search keyword
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [newest, popular, likes]
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of articles
 */
educationRoute.get('/articles', getArticles);

/**
 * @swagger
 * /api/v1/education/quick-guides:
 *   get:
 *     tags: [Education]
 *     summary: Get quick seed guides
 *     responses:
 *       200:
 *         description: List of quick seed guides
 */
educationRoute.get('/quick-guides', getQuickGuides);

/**
 * @swagger
 * /api/v1/education/articles/{id}:
 *   get:
 *     tags: [Education]
 *     summary: Get education article by ID or slug
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Article ID (e.g. edu-1) or slug
 *     responses:
 *       200:
 *         description: Article details
 *       404:
 *         description: Not found
 */
educationRoute.get('/articles/:id', getArticleByIdOrSlug);

/**
 * @swagger
 * /api/v1/education/articles/{id}/view:
 *   post:
 *     tags: [Education]
 *     summary: Increment article view count (Public)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: View recorded
 */
educationRoute.post('/articles/:id/view', rateLimit({ windowMs: 60 * 1000, max: 10, message: 'Terlalu banyak request view' }), incrementArticleViews);

/**
 * @swagger
 * /api/v1/education/articles/{id}/like:
 *   post:
 *     tags: [Education]
 *     summary: Toggle article like (Authenticated users only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [like, unlike]
 *     responses:
 *       200:
 *         description: Like updated
 *       401:
 *         description: Unauthorized
 */
educationRoute.post('/articles/:id/like', authenticate, toggleArticleLike);

// ─── Admin Routes ───────────────────────────────────────────

/**
 * @swagger
 * /api/v1/education/admin/stats:
 *   get:
 *     tags: [Education Admin]
 *     summary: Get education statistics (Admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Education stats
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
educationRoute.get('/admin/stats', authenticate, authorizeAdmin, getEducationStats);

/**
 * @swagger
 * /api/v1/education/admin/articles:
 *   post:
 *     tags: [Education Admin]
 *     summary: Create a new education article (Admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Article created
 */
educationRoute.post('/admin/articles', authenticate, authorizeAdmin, upload.single('imageFile'), createArticle);

/**
 * @swagger
 * /api/v1/education/admin/articles/{id}:
 *   patch:
 *     tags: [Education Admin]
 *     summary: Update an education article (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article updated
 *   delete:
 *     tags: [Education Admin]
 *     summary: Delete an education article (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article deleted
 */
educationRoute.patch('/admin/articles/:id', authenticate, authorizeAdmin, upload.single('imageFile'), updateArticle);
educationRoute.delete('/admin/articles/:id', authenticate, authorizeAdmin, deleteArticle);

export default educationRoute;
