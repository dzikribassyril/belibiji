import prisma from '../config/db.js';
import supabase from '../config/supabase.js';
import { sanitizeFileName } from '../middleware/upload.middleware.js';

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
 * Toggle like per-user (Authenticated user only) — anti-spam via tabel ArticleLike
 */
export const toggleArticleLike = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.educationArticle.findFirst({
      where: {
        OR: [{ articleId: id }, { slug: id }],
      },
      select: { articleId: true },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    }

    const userId = req.user.userId;

    const result = await prisma.$transaction(async (tx) => {
      const existingLike = await tx.articleLike.findUnique({
        where: { articleId_userId: { articleId: existing.articleId, userId } },
      });

      if (existingLike) {
        await tx.articleLike.delete({ where: { articleLikeId: existingLike.articleLikeId } });
        const updated = await tx.educationArticle.update({
          where: { articleId: existing.articleId },
          data: { likes: { decrement: 1 } },
          select: { articleId: true, likes: true },
        });
        return { action: 'unliked', updated };
      }

      await tx.articleLike.create({
        data: { articleId: existing.articleId, userId },
      });
      const updated = await tx.educationArticle.update({
        where: { articleId: existing.articleId },
        data: { likes: { increment: 1 } },
        select: { articleId: true, likes: true },
      });
      return { action: 'liked', updated };
    });

    return res.status(200).json({
      message: result.action === 'unliked' ? 'Batal menyukai artikel' : 'Artikel disukai',
      data: result.updated,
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

    const hasTitle = typeof title === 'string' && title.trim() !== '';
    if (!hasTitle || !slug || !categoryId || !summary || !content) {
      return res.status(400).json({
        message: 'Field title, slug, categoryId, summary, dan content wajib diisi.',
      });
    }

    // Handle image file upload to Supabase Storage if present (single file)
    const file = req.file;
    let finalImageUrl = imageUrl || '';

    if (file) {
      try {
        const fileName = `education/${sanitizeFileName(file.originalname)}`;
        const { error: uploadError } = await supabase.storage
          .from('gambar_product')
          .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            cacheControl: '3600',
            upsert: false,
          });

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('gambar_product')
            .getPublicUrl(fileName);
          finalImageUrl = urlData.publicUrl;
        } else {
          console.error('Failed to upload education image:', uploadError);
        }
      } catch (err) {
        console.error('Error during education image upload:', err);
      }
    }

    // Safely parse JSON strings when sent as multipart/form-data
    const parseField = (val) => {
      if (typeof val === 'string') {
        try {
          return JSON.parse(val);
        } catch (e) {
          return val;
        }
      }
      return val;
    };

    const parsedGrowthParams = parseField(growthParameters);
    const parsedSteps = parseField(steps);
    const parsedReferences = parseField(references);
    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    const parsedKeyPoints = Array.isArray(keyPoints)
      ? keyPoints
      : typeof keyPoints === 'string'
      ? keyPoints.split('\n').map((k) => k.trim()).filter(Boolean)
      : [];

    const newArticle = await prisma.educationArticle.create({
      data: {
        title,
        slug,
        categoryId,
        summary,
        content,
        readTime: readTime || '5 mnt baca',
        imageUrl: finalImageUrl,
        authorName: authorName || req.user.name,
        authorRole: authorRole || 'Pakar Pertanian',
        authorAvatar: authorAvatar || req.user.imageUrl || '',
        userId: req.user.userId,
        tags: parsedTags,
        keyPoints: parsedKeyPoints,
        growthParameters: parsedGrowthParams
          ? {
              create: parsedGrowthParams,
            }
          : undefined,
        steps: parsedSteps && parsedSteps.length > 0
          ? {
              create: parsedSteps.map((s, idx) => ({
                stepNumber: s.stepNumber || idx + 1,
                title: s.title,
                description: s.description,
              })),
            }
          : undefined,
        references: parsedReferences && parsedReferences.length > 0
          ? {
              create: parsedReferences.map((r) => ({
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

    const { title } = updateData;
    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
      return res.status(400).json({ message: 'Judul artikel harus berupa teks dan tidak boleh kosong.' });
    }

    // Handle image file upload to Supabase Storage if present (single file)
    const file = req.file;
    let finalImageUrl = updateData.imageUrl !== undefined ? updateData.imageUrl : existing.imageUrl;

    if (file) {
      try {
        const fileName = `education/${sanitizeFileName(file.originalname)}`;
        const { error: uploadError } = await supabase.storage
          .from('gambar_product')
          .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            cacheControl: '3600',
            upsert: false,
          });

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('gambar_product')
            .getPublicUrl(fileName);
          finalImageUrl = urlData.publicUrl;
        } else {
          console.error('Failed to upload education image:', uploadError);
        }
      } catch (err) {
        console.error('Error during education image upload:', err);
      }
    }

    // Safely parse JSON strings when sent as multipart/form-data
    const parseField = (val) => {
      if (typeof val === 'string') {
        try {
          return JSON.parse(val);
        } catch (e) {
          return val;
        }
      }
      return val;
    };

    const parsedGrowthParams = parseField(updateData.growthParameters);
    const parsedTags = updateData.tags !== undefined
      ? (Array.isArray(updateData.tags)
        ? updateData.tags
        : typeof updateData.tags === 'string'
        ? updateData.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : existing.tags)
      : existing.tags;

    const parsedKeyPoints = updateData.keyPoints !== undefined
      ? (Array.isArray(updateData.keyPoints)
        ? updateData.keyPoints
        : typeof updateData.keyPoints === 'string'
        ? updateData.keyPoints.split('\n').map((k) => k.trim()).filter(Boolean)
        : existing.keyPoints)
      : existing.keyPoints;

    const updated = await prisma.educationArticle.update({
      where: { articleId: existing.articleId },
      data: {
        title: title !== undefined ? title : existing.title,
        slug: updateData.slug !== undefined ? updateData.slug : existing.slug,
        categoryId: updateData.categoryId !== undefined ? updateData.categoryId : existing.categoryId,
        summary: updateData.summary !== undefined ? updateData.summary : existing.summary,
        content: updateData.content !== undefined ? updateData.content : existing.content,
        readTime: updateData.readTime !== undefined ? updateData.readTime : existing.readTime,
        imageUrl: finalImageUrl,
        authorName: updateData.authorName !== undefined ? updateData.authorName : existing.authorName,
        authorRole: updateData.authorRole !== undefined ? updateData.authorRole : existing.authorRole,
        authorAvatar: updateData.authorAvatar !== undefined ? updateData.authorAvatar : existing.authorAvatar,
        tags: parsedTags,
        keyPoints: parsedKeyPoints,
        growthParameters: parsedGrowthParams
          ? {
              upsert: {
                create: parsedGrowthParams,
                update: parsedGrowthParams,
              },
            }
          : undefined,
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
