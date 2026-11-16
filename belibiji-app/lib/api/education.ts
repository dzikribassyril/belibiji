import { getApiBaseUrl } from '@/lib/api-config';
import {
  educationArticles as staticArticles,
  educationCategories as staticCategories,
  quickSeedGuides as staticQuickGuides,
  EducationArticle,
} from '@/lib/data/educationData';
import {
  getLocalCustomArticles,
  getLocalDeletedArticleIds,
  saveLocalCustomArticle,
  markLocalArticleDeleted,
} from '@/lib/utils/educationStorage';

export interface EducationCategoryItem {
  id: string;
  slug?: string;
  name: string;
  label: string;
  icon?: string;
  count?: number;
}

export interface EducationStats {
  totalArticles: number;
  totalCategories: number;
  totalViews: number;
  totalLikes: number;
}

/**
 * Normalizes backend article response to match frontend EducationArticle interface
 */
export function mapBackendArticleToEducationArticle(item: any): EducationArticle {
  const publishedDate = item.publishedAt ? new Date(item.publishedAt) : new Date();
  const formattedDate = publishedDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    id: item.articleId || item.id,
    slug: item.slug,
    title: item.title,
    category: item.category?.name || item.category || 'Umum',
    categorySlug: item.category?.slug || item.categorySlug || 'all',
    summary: item.summary,
    content: item.content,
    readTime: item.readTime || '5 mnt baca',
    imageUrl: item.imageUrl || '/asset/edukasi.png',
    author: {
      name: item.authorName || item.author?.name || 'Pakar BeliBiji',
      role: item.authorRole || item.author?.role || 'Agronomist',
      avatar: item.authorAvatar || item.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    publishedAt: typeof item.publishedAt === 'string' && item.publishedAt.length < 20 ? item.publishedAt : formattedDate,
    views: typeof item.views === 'number' ? item.views : 0,
    likes: typeof item.likes === 'number' ? item.likes : 0,
    tags: Array.isArray(item.tags) ? item.tags : [],
    keyPoints: Array.isArray(item.keyPoints) ? item.keyPoints : [],
    growthParameters: item.growthParameters
      ? {
          seedType: item.growthParameters.seedType || '',
          temperature: item.growthParameters.temperature || '',
          soilMoisture: item.growthParameters.soilMoisture || '',
          soilType: item.growthParameters.soilType || '',
          phLevel: item.growthParameters.phLevel || '',
          sunlight: item.growthParameters.sunlight || '',
          germinationDays: item.growthParameters.germinationDays || '',
          plantingDepth: item.growthParameters.plantingDepth || '',
          wateringFrequency: item.growthParameters.wateringFrequency || '',
        }
      : undefined,
    steps: Array.isArray(item.steps)
      ? item.steps.map((s: any) => ({
          stepNumber: s.stepNumber,
          title: s.title,
          description: s.description,
        }))
      : undefined,
    references: Array.isArray(item.references)
      ? item.references.map((r: any) => ({
          title: r.title,
          source: r.source,
          type: r.type,
          url: r.url,
        }))
      : undefined,
  };
}

/**
 * Fetch all categories with graceful fallback
 */
export async function getEducationCategories(): Promise<EducationCategoryItem[]> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/categories`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) throw new Error('Failed to fetch categories');
    const json = await res.json();

    const backendCats: EducationCategoryItem[] = (json.data || []).map((cat: any) => ({
      id: cat.slug,
      slug: cat.slug,
      name: cat.name,
      label: cat.label || cat.name,
      icon: cat.icon || '🌱',
      count: cat._count?.articles ?? 0,
    }));

    return [
      { id: 'all', slug: 'all', name: 'Semua', label: 'Semua', icon: '🌾' },
      ...backendCats,
    ];
  } catch (error) {
    console.warn('Using static categories fallback due to network/api issue:', error);
    return staticCategories.map((c) => ({
      id: c.id,
      slug: c.id,
      name: c.name,
      label: c.label,
      icon: c.icon,
    }));
  }
}

/**
 * Fetch articles with filtering, searching, and sorting (with graceful fallback)
 */
export async function getEducationArticles(params?: {
  category?: string;
  q?: string;
  sortBy?: 'newest' | 'popular' | 'likes';
}): Promise<EducationArticle[]> {
  try {
    const baseUrl = getApiBaseUrl();
    const query = new URLSearchParams();

    if (params?.category && params.category !== 'all') {
      query.set('category', params.category);
    }
    if (params?.q && params.q.trim()) {
      query.set('q', params.q.trim());
    }
    if (params?.sortBy) {
      query.set('sortBy', params.sortBy);
    }

    const qs = query.toString();
    const url = `${baseUrl}/api/v1/education/articles${qs ? `?${qs}` : ''}`;

    const res = await fetch(url, {
      cache: 'no-store',
    });

    if (!res.ok) throw new Error('Failed to fetch articles');
    const json = await res.json();

    if (Array.isArray(json.data) && json.data.length > 0) {
      const serverArticles: EducationArticle[] = json.data.map(mapBackendArticleToEducationArticle);
      const customArticles = getLocalCustomArticles().map(mapBackendArticleToEducationArticle);
      const deletedIds = getLocalDeletedArticleIds();

      // Merge custom articles (replace or prepend)
      const mergedMap = new Map<string, EducationArticle>();
      customArticles.forEach((art) => mergedMap.set(art.id, art));
      serverArticles.forEach((art) => {
        if (!mergedMap.has(art.id)) {
          mergedMap.set(art.id, art);
        }
      });

      let merged = Array.from(mergedMap.values()).filter((a) => !deletedIds.includes(a.id));
      return merged;
    }
  } catch (error) {
    console.warn('Using static articles fallback due to network/api issue:', error);
  }

  // Graceful client fallback using staticArticles & local custom
  const customArticles = getLocalCustomArticles().map(mapBackendArticleToEducationArticle);
  const deletedIds = getLocalDeletedArticleIds();
  const baseMap = new Map<string, EducationArticle>();
  customArticles.forEach((a) => baseMap.set(a.id, a));
  staticArticles.forEach((a) => {
    if (!baseMap.has(a.id)) {
      baseMap.set(a.id, a);
    }
  });

  let result = Array.from(baseMap.values()).filter((a) => !deletedIds.includes(a.id));

  if (params?.category && params.category !== 'all') {
    result = result.filter(
      (a) =>
        a.categorySlug === params.category ||
        a.category.toLowerCase() === params.category!.toLowerCase()
    );
  }
  if (params?.q && params.q.trim()) {
    const q = params.q.toLowerCase().trim();
    result = result.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (a.author?.name || (a as any).authorName || '').toLowerCase().includes(q) ||
        (a.tags && a.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }
  if (params?.sortBy === 'popular') {
    result.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    result.sort((a, b) => b.id.localeCompare(a.id));
  }

  return result;
}

/**
 * Fetch a single article by ID or slug (with graceful fallback)
 */
export async function getEducationArticleById(idOrSlug: string): Promise<EducationArticle | null> {
  // Check local custom articles first
  const customArticles = getLocalCustomArticles();
  const localMatch = customArticles.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
  if (localMatch) return localMatch;

  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/articles/${encodeURIComponent(idOrSlug)}`, {
      cache: 'no-store',
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        return mapBackendArticleToEducationArticle(json.data);
      }
    }
  } catch (error) {
    console.warn(`Fallback to static article for ${idOrSlug}:`, error);
  }

  // Fallback to static article
  const fallback = staticArticles.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
  return fallback || null;
}

/**
 * Record a page view count on the backend
 */
export async function recordEducationView(articleId: string): Promise<number | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/articles/${encodeURIComponent(articleId)}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (res.ok) {
      const json = await res.json();
      return json.data?.views ?? null;
    }
  } catch (error) {
    // Non-blocking error
    console.error('Failed to record view to backend:', error);
  }
  return null;
}

/**
 * Toggle like for an article (Authenticated users only)
 */
export async function toggleEducationLike(
  articleId: string,
  token: string,
  action?: 'like' | 'unlike'
): Promise<{ likes: number } | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/articles/${encodeURIComponent(articleId)}/like`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    });

    if (res.ok) {
      const json = await res.json();
      return json.data ?? null;
    } else {
      const errJson = await res.json();
      throw new Error(errJson.message || 'Gagal mengubah status suka');
    }
  } catch (error: any) {
    console.error('Failed to toggle like in backend:', error);
    throw error;
  }
}

/**
 * Fetch education admin statistics (Admin only)
 */
export async function getEducationAdminStats(token: string): Promise<EducationStats | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/admin/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (res.ok) {
      const json = await res.json();
      return json.data;
    }
  } catch (error) {
    console.error('Failed to fetch admin stats:', error);
  }
  return null;
}

/**
 * Create a new article (Admin only)
 */
export async function createEducationArticle(
  articleData: any,
  token?: string | null
): Promise<EducationArticle | null> {
  const baseUrl = getApiBaseUrl();

  // Try calling backend API if token is provided
  if (token) {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };
      let body: any;

      if (articleData instanceof FormData) {
        body = articleData;
      } else if (articleData.imageFile instanceof File) {
        const formData = new FormData();
        Object.keys(articleData).forEach((key) => {
          if (key === 'imageFile') {
            formData.append('image', articleData.imageFile);
            formData.append('imageFile', articleData.imageFile);
          } else if (typeof articleData[key] === 'object' && articleData[key] !== null) {
            formData.append(key, JSON.stringify(articleData[key]));
          } else if (articleData[key] !== undefined) {
            formData.append(key, String(articleData[key]));
          }
        });
        body = formData;
      } else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(articleData);
      }

      const res = await fetch(`${baseUrl}/api/v1/education/admin/articles`, {
        method: 'POST',
        headers,
        body,
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const mapped = mapBackendArticleToEducationArticle(json.data);
          saveLocalCustomArticle(mapped);
          return mapped;
        }
      } else {
        const errJson = await res.json().catch(() => null);
        console.warn('Backend rejected article creation:', errJson?.message);
      }
    } catch (err) {
      console.warn('API error creating article, saving locally:', err);
    }
  }

  // Local fallback: generate ID and persist locally
  const newId = articleData.id || `edu-custom-${Date.now()}`;
  const localPreviewUrl = articleData.imageFile instanceof File
    ? URL.createObjectURL(articleData.imageFile)
    : (articleData.imageUrl || 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80');

  const localArticle: EducationArticle = {
    id: newId,
    slug: articleData.slug || newId,
    title: articleData.title,
    category: articleData.category || 'Cara Menanam Biji',
    categorySlug: articleData.categorySlug || articleData.categoryId || 'benih-biji',
    summary: articleData.summary || '',
    content: articleData.content || '',
    readTime: articleData.readTime || '5 mnt baca',
    imageUrl: localPreviewUrl,
    author: {
      name: articleData.authorName || 'Pakar Agronomi BeliBiji',
      role: articleData.authorRole || 'Spesialis Budidaya',
      avatar: articleData.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    publishedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    views: 0,
    likes: 0,
    tags: Array.isArray(articleData.tags) ? articleData.tags : [],
    keyPoints: Array.isArray(articleData.keyPoints) ? articleData.keyPoints : [],
    growthParameters: articleData.growthParameters,
    steps: articleData.steps,
    references: articleData.references,
  };

  saveLocalCustomArticle(localArticle);
  return localArticle;
}

/**
 * Update an existing article (Admin only)
 */
export async function updateEducationArticle(
  id: string,
  articleData: any,
  token?: string | null
): Promise<EducationArticle | null> {
  const baseUrl = getApiBaseUrl();

  // Try calling backend API if token is provided
  if (token) {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };
      let body: any;

      if (articleData instanceof FormData) {
        body = articleData;
      } else if (articleData.imageFile instanceof File) {
        const formData = new FormData();
        Object.keys(articleData).forEach((key) => {
          if (key === 'imageFile') {
            formData.append('image', articleData.imageFile);
            formData.append('imageFile', articleData.imageFile);
          } else if (typeof articleData[key] === 'object' && articleData[key] !== null) {
            formData.append(key, JSON.stringify(articleData[key]));
          } else if (articleData[key] !== undefined) {
            formData.append(key, String(articleData[key]));
          }
        });
        body = formData;
      } else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(articleData);
      }

      const res = await fetch(`${baseUrl}/api/v1/education/admin/articles/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers,
        body,
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const mapped = mapBackendArticleToEducationArticle(json.data);
          saveLocalCustomArticle(mapped);
          return mapped;
        }
      }
    } catch (err) {
      console.warn('API error updating article, updating locally:', err);
    }
  }

  // Update in local custom storage
  const localPreviewUrl = articleData.imageFile instanceof File
    ? URL.createObjectURL(articleData.imageFile)
    : articleData.imageUrl;

  const updatedData: any = {
    ...articleData,
    imageUrl: localPreviewUrl || articleData.imageUrl,
    author: {
      name: articleData.authorName || articleData.author?.name || 'Pakar Agronomi BeliBiji',
      role: articleData.authorRole || articleData.author?.role || 'Spesialis Budidaya',
      avatar: articleData.authorAvatar || articleData.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    id,
  };
  saveLocalCustomArticle(updatedData);
  return updatedData as EducationArticle;
}

/**
 * Delete an article (Admin only)
 */
export async function deleteEducationArticle(
  id: string,
  token?: string | null
): Promise<boolean> {
  const baseUrl = getApiBaseUrl();

  // Mark deleted locally immediately for seamless UI
  markLocalArticleDeleted(id);

  if (token) {
    try {
      const res = await fetch(`${baseUrl}/api/v1/education/admin/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return res.ok;
    } catch (err) {
      console.warn('API error deleting article, deletion marked locally:', err);
    }
  }

  return true;
}

