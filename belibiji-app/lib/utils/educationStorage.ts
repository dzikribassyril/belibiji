// Utility to manage client-side state for education articles (Views, Likes, Last Viewed)
// Stored in localStorage and synchronized with backend API.
import { recordEducationView } from '@/lib/api/education';

const STORAGE_KEYS = {
  VIEWS_PREFIX: 'belibiji_edu_views_',
  LIKES_PREFIX: 'belibiji_edu_likes_',
  IS_LIKED_PREFIX: 'belibiji_edu_is_liked_',
  LAST_VIEWED_TIME_PREFIX: 'belibiji_edu_last_view_time_',
  RESET_FLAG: 'belibiji_edu_reset_zero_v1',
  HIDDEN_ARTICLES: 'belibiji_edu_hidden_articles',
  LOCAL_CREATED_ARTICLES: 'belibiji_edu_created_articles',
  LOCAL_DELETED_ARTICLES: 'belibiji_edu_deleted_articles',
};

// Dispatches a custom event to keep views & likes in sync across components
const dispatchEduUpdateEvent = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('belibiji_edu_storage_change'));
  }
};

/**
 * Resets all education views, likes, and history back to 0
 */
export const resetAllEducationStats = () => {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.startsWith(STORAGE_KEYS.VIEWS_PREFIX) ||
          key.startsWith(STORAGE_KEYS.LIKES_PREFIX) ||
          key.startsWith(STORAGE_KEYS.IS_LIKED_PREFIX) ||
          key.startsWith(STORAGE_KEYS.LAST_VIEWED_TIME_PREFIX))
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(STORAGE_KEYS.RESET_FLAG, 'true');
    dispatchEduUpdateEvent();
  } catch (e) {
    console.error('Error resetting education stats', e);
  }
};

// Auto-run one-time reset on client to ensure all views and likes start fresh at 0
if (typeof window !== 'undefined') {
  try {
    if (!localStorage.getItem(STORAGE_KEYS.RESET_FLAG)) {
      resetAllEducationStats();
    }
  } catch (e) {
    // Ignore storage access errors
  }
}

export const getArticleViews = (articleId: string, initialViews: number = 0): number => {
  if (typeof window === 'undefined') return initialViews;
  try {
    const customCount = localStorage.getItem(`${STORAGE_KEYS.VIEWS_PREFIX}${articleId}`);
    if (customCount !== null) {
      const parsed = parseInt(customCount, 10);
      return isNaN(parsed) ? initialViews : parsed;
    }
  } catch (e) {
    console.error('Error reading views', e);
  }
  return initialViews;
};

export const incrementArticleViews = (articleId: string, initialViews: number = 0): number => {
  if (typeof window === 'undefined') return initialViews;
  try {
    const current = getArticleViews(articleId, initialViews);
    const updated = current + 1;
    localStorage.setItem(`${STORAGE_KEYS.VIEWS_PREFIX}${articleId}`, updated.toString());
    dispatchEduUpdateEvent();

    // Async sync with backend
    recordEducationView(articleId).catch(() => {});

    return updated;
  } catch (e) {
    console.error('Error incrementing views', e);
    return initialViews;
  }
};

export const getArticleLikes = (articleId: string, initialLikes: number = 0): { likes: number; isLiked: boolean } => {
  if (typeof window === 'undefined') return { likes: initialLikes, isLiked: false };
  try {
    const isLikedStr = localStorage.getItem(`${STORAGE_KEYS.IS_LIKED_PREFIX}${articleId}`);
    const likesStr = localStorage.getItem(`${STORAGE_KEYS.LIKES_PREFIX}${articleId}`);
    
    const isLiked = isLikedStr === 'true';
    let likes = initialLikes;
    if (likesStr !== null) {
      const parsed = parseInt(likesStr, 10);
      if (!isNaN(parsed)) likes = parsed;
    }
    return { likes, isLiked };
  } catch (e) {
    console.error('Error reading likes', e);
    return { likes: initialLikes, isLiked: false };
  }
};

export const toggleArticleLike = (articleId: string, initialLikes: number = 0): { likes: number; isLiked: boolean } => {
  if (typeof window === 'undefined') return { likes: initialLikes, isLiked: false };
  try {
    const current = getArticleLikes(articleId, initialLikes);
    const newIsLiked = !current.isLiked;
    const newLikes = newIsLiked ? current.likes + 1 : Math.max(0, current.likes - 1);
    
    localStorage.setItem(`${STORAGE_KEYS.IS_LIKED_PREFIX}${articleId}`, newIsLiked.toString());
    localStorage.setItem(`${STORAGE_KEYS.LIKES_PREFIX}${articleId}`, newLikes.toString());
    dispatchEduUpdateEvent();
    return { likes: newLikes, isLiked: newIsLiked };
  } catch (e) {
    console.error('Error toggling like', e);
    return { likes: initialLikes, isLiked: false };
  }
};

export const recordLastViewed = (articleId: string) => {
  if (typeof window === 'undefined') return;
  try {
    const now = Date.now();
    localStorage.setItem(`${STORAGE_KEYS.LAST_VIEWED_TIME_PREFIX}${articleId}`, now.toString());
  } catch (e) {
    console.error('Error recording last viewed', e);
  }
};

export const getLastViewedTimestamp = (articleId: string): number | null => {
  if (typeof window === 'undefined') return null;
  try {
    const timeStr = localStorage.getItem(`${STORAGE_KEYS.LAST_VIEWED_TIME_PREFIX}${articleId}`);
    if (!timeStr) return null;
    const time = parseInt(timeStr, 10);
    return isNaN(time) ? null : time;
  } catch (e) {
    return null;
  }
};

export const formatTimeAgo = (timestamp: number | null): string | null => {
  if (!timestamp) return null;
  const now = Date.now();
  const diffSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));

  if (diffSeconds < 60) return '0 mnt lalu';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} mnt lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;

  const date = new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getLastViewedTime = (articleId: string): string | null => {
  const ts = getLastViewedTimestamp(articleId);
  return formatTimeAgo(ts);
};

// ─── Visibility Management (Published / Hidden) ─────────────

export const getHiddenArticleIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HIDDEN_ARTICLES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const isArticleVisible = (articleId: string): boolean => {
  const hidden = getHiddenArticleIds();
  return !hidden.includes(articleId);
};

export const toggleArticleVisibility = (articleId: string): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const hidden = getHiddenArticleIds();
    let newHidden: string[];
    if (hidden.includes(articleId)) {
      newHidden = hidden.filter((id) => id !== articleId);
    } else {
      newHidden = [...hidden, articleId];
    }
    localStorage.setItem(STORAGE_KEYS.HIDDEN_ARTICLES, JSON.stringify(newHidden));
    dispatchEduUpdateEvent();
    return !newHidden.includes(articleId); // returns true if now visible
  } catch (e) {
    console.error('Error toggling visibility', e);
    return true;
  }
};

export const setArticleVisibility = (articleId: string, visible: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    const hidden = getHiddenArticleIds();
    let newHidden: string[];
    if (visible) {
      newHidden = hidden.filter((id) => id !== articleId);
    } else {
      if (!hidden.includes(articleId)) {
        newHidden = [...hidden, articleId];
      } else {
        newHidden = hidden;
      }
    }
    localStorage.setItem(STORAGE_KEYS.HIDDEN_ARTICLES, JSON.stringify(newHidden));
    dispatchEduUpdateEvent();
  } catch (e) {
    console.error('Error setting visibility', e);
  }
};

// ─── Local Custom Articles Storage (Offline / Fallback CRUD) ──

export const getLocalCustomArticles = (): any[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_CREATED_ARTICLES);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: any) => {
      if (!item || typeof item !== 'object') return item;
      return {
        ...item,
        author:
          item.author && typeof item.author === 'object'
            ? item.author
            : {
                name: item.authorName || 'Pakar Agronomi BeliBiji',
                role: item.authorRole || 'Spesialis Budidaya',
                avatar: item.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
              },
      };
    });
  } catch (e) {
    return [];
  }
};

export const saveLocalCustomArticle = (article: any): void => {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalCustomArticles();
    const existingIndex = current.findIndex((a) => a.id === article.id);
    let updated: any[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = { ...updated[existingIndex], ...article };
    } else {
      updated = [article, ...current];
    }
    localStorage.setItem(STORAGE_KEYS.LOCAL_CREATED_ARTICLES, JSON.stringify(updated));
    dispatchEduUpdateEvent();
  } catch (e) {
    console.error('Error saving local article', e);
  }
};

export const getLocalDeletedArticleIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_DELETED_ARTICLES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const markLocalArticleDeleted = (articleId: string): void => {
  if (typeof window === 'undefined') return;
  try {
    // 1. Remove from local created list if present
    const created = getLocalCustomArticles().filter((a) => a.id !== articleId);
    localStorage.setItem(STORAGE_KEYS.LOCAL_CREATED_ARTICLES, JSON.stringify(created));

    // 2. Add to deleted IDs list
    const deleted = getLocalDeletedArticleIds();
    if (!deleted.includes(articleId)) {
      localStorage.setItem(STORAGE_KEYS.LOCAL_DELETED_ARTICLES, JSON.stringify([...deleted, articleId]));
    }
    dispatchEduUpdateEvent();
  } catch (e) {
    console.error('Error marking article deleted', e);
  }
};


