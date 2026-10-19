// Utility to manage client-side state for education articles (Views, Likes, Last Viewed)
// Stored in localStorage and synchronized with backend API.
import { recordEducationView } from '@/lib/api/education';

const STORAGE_KEYS = {
  VIEWS_PREFIX: 'belibiji_edu_views_',
  LIKES_PREFIX: 'belibiji_edu_likes_',
  IS_LIKED_PREFIX: 'belibiji_edu_is_liked_',
  LAST_VIEWED_TIME_PREFIX: 'belibiji_edu_last_view_time_',
  RESET_FLAG: 'belibiji_edu_reset_zero_v1',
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

