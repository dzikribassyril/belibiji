import prisma from '../config/db.js';

const articleInclude = {
  category: {
    select: {
      categoryId: true,
      slug: true,
      name: true,
      label: true,
      icon: true,
    },
  },
  growthParameters: true,
  steps: {
    orderBy: {
      stepNumber: 'asc',
    },
  },
  references: true,
  quickGuides: true,
};

// ─── Public Endpoints ─────────────────────────────────────────

/**
 * Get all education categories with article counts
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.educationCategory.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    });

    return res.status(200).json({
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get education articles with optional filtering, search, and sorting
 */
export const getArticles = async (req, res, next) => {
  try {
    const { category, q, sortBy } = req.query;

    const where = {};

    // Filter by category slug
    if (category && category !== 'all') {
      where.category = {
        slug: category,
      };
    }

    // Search keyword
    if (q && q.trim()) {
      const keyword = q.trim();
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { summary: { contains: keyword, mode: 'insensitive' } },
        { authorName: { contains: keyword, mode: 'insensitive' } },
        { category: { name: { contains: keyword, mode: 'insensitive' } } },
        { tags: { has: keyword } },
      ];
    }

    // Sorting
    let orderBy = { publishedAt: 'desc' };
    if (sortBy === 'popular') {
      orderBy = { views: 'desc' };
    } else if (sortBy === 'likes') {
      orderBy = { likes: 'desc' };
    }

    const articles = await prisma.educationArticle.findMany({
      where,
      orderBy,
      include: articleInclude,
    });

    return res.status(200).json({
      data: articles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single article by ID or slug
 */
export const getArticleByIdOrSlug = async (req, res, next) => {
  try {
    const { id } = req.params;

    const article = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
      include: articleInclude,
    });

    if (!article) {
      return res.status(404).json({
        message: 'Artikel edukasi tidak ditemukan',
      });
    }

    return res.status(200).json({
      data: article,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Increment view count for an article (Public)
 */
export const incrementArticleViews = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find article first
    const existing = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
      select: { articleId: true },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    }

    const updated = await prisma.educationArticle.update({
      where: { articleId: existing.articleId },
      data: {
        views: {
          increment: 1,
        },
      },
      select: { articleId: true, views: true },
    });

    return res.status(200).json({
      message: 'View tercatat',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle or update like count (Authenticated user only)
 */
export const toggleArticleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'like' or 'unlike'

    const existing = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
      select: { articleId: true, likes: true },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    }

    let newLikes = existing.likes;
    if (action === 'unlike') {
      newLikes = Math.max(0, existing.likes - 1);
    } else {
      newLikes = existing.likes + 1;
    }

    const updated = await prisma.educationArticle.update({
      where: { articleId: existing.articleId },
      data: {
        likes: newLikes,
      },
      select: { articleId: true, likes: true },
    });

    return res.status(200).json({
      message: action === 'unlike' ? 'Batal menyukai artikel' : 'Artikel disukai',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all quick seed guides
 */
export const getQuickGuides = async (req, res, next) => {
  try {
    const guides = await prisma.quickSeedGuide.findMany({
      orderBy: { name: 'asc' },
      include: {
        article: {
          select: {
            articleId: true,
            slug: true,
            title: true,
          },
        },
        variety: {
          select: {
            varietyId: true,
            name: true,
            plantType: true,
          },
        },
      },
    });

    return res.status(200).json({
      data: guides,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Admin Endpoints ──────────────────────────────────────────

/**
 * Get education statistics for admin dashboard
 */
export const getEducationStats = async (req, res, next) => {
  try {
    const totalArticles = await prisma.educationArticle.count();
    const totalCategories = await prisma.educationCategory.count();
    const aggregate = await prisma.educationArticle.aggregate({
      _sum: {
        views: true,
        likes: true,
      },
    });

    return res.status(200).json({
      data: {
        totalArticles,
        totalCategories,
        totalViews: aggregate._sum.views || 0,
        totalLikes: aggregate._sum.likes || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new article (Admin only)
 */
export const createArticle = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      categoryId,
      summary,
      content,
      readTime,
      imageUrl,
      authorName,
      authorRole,
      authorAvatar,
      tags,
      keyPoints,
      growthParameters,
      steps,
      references,
    } = req.body;

    if (!title || !slug || !categoryId || !summary || !content) {
      return res.status(400).json({
        message: 'Field title, slug, categoryId, summary, dan content wajib diisi.',
      });
    }

    const newArticle = await prisma.educationArticle.create({
      data: {
        title,
        slug,
        categoryId,
        summary,
        content,
        readTime: readTime || '5 mnt baca',
        imageUrl: imageUrl || '',
        authorName: authorName || req.user.name,
        authorRole: authorRole || 'Pakar Pertanian',
        authorAvatar: authorAvatar || req.user.imageUrl || '',
        userId: req.user.userId,
        tags: tags || [],
        keyPoints: keyPoints || [],
        growthParameters: growthParameters
          ? {
              create: growthParameters,
            }
          : undefined,
        steps: steps && steps.length > 0
          ? {
              create: steps.map((s, idx) => ({
                stepNumber: s.stepNumber || idx + 1,
                title: s.title,
                description: s.description,
              })),
            }
          : undefined,
        references: references && references.length > 0
          ? {
              create: references.map((r) => ({
                title: r.title,
                source: r.source,
                type: r.type || 'website',
                url: r.url,
              })),
            }
          : undefined,
      },
      include: articleInclude,
    });

    return res.status(201).json({
      message: 'Artikel edukasi berhasil dibuat',
      data: newArticle,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an article (Admin only)
 */
export const updateArticle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const existing = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    }

    const updated = await prisma.educationArticle.update({
      where: { articleId: existing.articleId },
      data: {
        title: updateData.title,
        slug: updateData.slug,
        categoryId: updateData.categoryId,
        summary: updateData.summary,
        content: updateData.content,
        readTime: updateData.readTime,
        imageUrl: updateData.imageUrl,
        authorName: updateData.authorName,
        authorRole: updateData.authorRole,
        authorAvatar: updateData.authorAvatar,
        tags: updateData.tags,
        keyPoints: updateData.keyPoints,
      },
      include: articleInclude,
    });

    return res.status(200).json({
      message: 'Artikel edukasi berhasil diperbarui',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an article (Admin only)
 */
export const deleteArticle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    }

    await prisma.educationArticle.delete({
      where: { articleId: existing.articleId },
    });

    return res.status(200).json({
      message: 'Artikel edukasi berhasil dihapus',
    });
  } catch (error) {
    next(error);
  }
};
