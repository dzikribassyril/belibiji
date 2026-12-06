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
      id: cat.categoryId ?? cat.slug,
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

    if (Array.isArray(json.data)) {
      return json.data.map(mapBackendArticleToEducationArticle);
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
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/education/articles/${encodeURIComponent(idOrSlug)}`, {
      cache: 'no-store',
    });

    if (res.status === 404) return null;
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        return mapBackendArticleToEducationArticle(json.data);
      }
    }
  } catch (error) {
    console.warn(`Fallback to static article for ${idOrSlug}:`, error);
  }

  const fallback = [...getLocalCustomArticles(), ...staticArticles].find(
    (article) => article.id === idOrSlug || article.slug === idOrSlug
  );
  return fallback && !getLocalDeletedArticleIds().includes(fallback.id) ? fallback : null;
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

type ArticlePayload = FormData | Record<string, unknown>;

async function saveEducationArticle(
  article: ArticlePayload,
  token: string | null | undefined,
  id?: string
): Promise<EducationArticle> {
  if (!token) throw new Error('Silakan masuk kembali untuk menyimpan artikel.');

  const headers = new Headers({ Authorization: `Bearer ${token}` });
  let body: BodyInit;
  if (article instanceof FormData) {
    body = article;
  } else if (article.imageFile instanceof File) {
    const form = new FormData();
    form.append('imageFile', article.imageFile);
    for (const [key, value] of Object.entries(article)) {
      if (key === 'imageFile' || value == null) continue;
      if (key === 'tags' && Array.isArray(value)) form.append(key, value.join(','));
      else if (key === 'keyPoints' && Array.isArray(value)) form.append(key, value.join('\n'));
      else form.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
    body = form;
  } else {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(article);
  }

  const url = `${getApiBaseUrl()}/api/v1/education/admin/articles`;
  const response = await fetch(id ? `${url}/${encodeURIComponent(id)}` : url, {
    method: id ? 'PATCH' : 'POST',
    headers,
    body,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !(result?.data?.articleId || result?.data?.id)) {
    throw new Error(result?.message || 'Server belum mengonfirmasi penyimpanan artikel. Coba lagi.');
  }
  const saved = mapBackendArticleToEducationArticle(result.data);
  saveLocalCustomArticle(saved);
  return saved;
}

export function createEducationArticle(article: ArticlePayload, token?: string | null) {
  return saveEducationArticle(article, token);
}

export function updateEducationArticle(id: string, article: ArticlePayload, token?: string | null) {
  return saveEducationArticle(article, token, id);
}

export async function deleteEducationArticle(id: string, token?: string | null): Promise<boolean> {
  if (!token) throw new Error('Silakan masuk kembali untuk menghapus artikel.');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/education/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return false;
  markLocalArticleDeleted(id);
  return true;
}
