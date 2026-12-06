'use client';

import { useEffect, useMemo, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Review {
  reviewId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  sentiment?: string | null;
  sentimentConfidence?: number | null;
  sentimentEmoji?: string | null;
  sentimentUpdatedAt?: string | null;
  images?: string[] | null;
  imageUrl?: string | null;
  user?: { userId: string; name: string; email: string } | null;
  product?: { productId: string; productName: string; category: string; status: string } | null;
}

export default function AdminProductReviewPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filtered, setFiltered] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });
  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/product/review/admin/all`, { headers: authH() })
      .then((r) => r.json())
      .then((d) => {
        const arr = d.data ?? [];
        setReviews(arr);
        setFiltered(arr);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    let r = reviews;
    if (search) {
      const q = search.toLowerCase();
      r = r.filter((rev) =>
        (rev.comment ?? '').toLowerCase().includes(q) ||
        (rev.user?.name ?? '').toLowerCase().includes(q) ||
        (rev.user?.email ?? '').toLowerCase().includes(q) ||
        (rev.product?.productName ?? '').toLowerCase().includes(q)
      );
    }
    if (sentimentFilter) {
      r = r.filter((rev) => {
        const value = rev.sentiment ?? 'unlabeled';
        return value === sentimentFilter;
      });
    }
    if (productFilter) {
      r = r.filter((rev) => rev.product?.productId === productFilter);
    }
    setFiltered(r);
  }, [search, sentimentFilter, productFilter, reviews]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const positive = reviews.filter((r) => r.sentiment === 'positive').length;
    const neutral = reviews.filter((r) => r.sentiment === 'neutral').length;
    const negative = reviews.filter((r) => r.sentiment === 'negative').length;
    const unlabeled = reviews.filter((r) => !r.sentiment).length;
    return { total, positive, neutral, negative, unlabeled };
  }, [reviews]);

  const products = useMemo(() => {
    const map = new Map<string, string>();
    reviews.forEach((r) => {
      if (r.product?.productId && r.product?.productName) {
        map.set(r.product.productId, r.product.productName);
      }
    });
    return Array.from(map.entries());
  }, [reviews]);

  const formatDate = (date?: string | null) =>
    date ? new Date(date).toLocaleDateString('id-ID') : '—';

  const formatTime = (date?: string | null) =>
    date ? new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';

  const confidencePct = (v?: number | null) => (typeof v === 'number' ? `${Math.round(v * 100)}%` : '—');

  const handleAnalyze = async (reviewId: string) => {
    setAnalyzingId(reviewId);
    try {
      const res = await fetch(`${API}/api/v1/product/review/${reviewId}/analyze`, {
        method: 'POST',
        headers: authH(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Gagal menganalisis ulasan.');

      const updated = data.data ?? null;
      if (updated) {
        setReviews((prev) => prev.map((r) => (r.reviewId === reviewId ? { ...r, ...updated } : r)));
      }
      showToast('success', 'Sentimen berhasil diperbarui.');
    } catch (e: unknown) {
      showToast('error', e instanceof Error ? e.message : 'Gagal menganalisis ulasan.');
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Pantau kualitas ulasan produk dan hasil analisis sentimen AI.</p>

      {toast && (
        <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>
          {toast.msg}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon="🧾" label="Total Ulasan" value={stats.total} color="blue" />
        <StatCard icon="😊" label="Positif" value={stats.positive} color="green" />
        <StatCard icon="😐" label="Netral" value={stats.neutral} color="yellow" />
        <StatCard icon="😞" label="Negatif" value={stats.negative} color="red" />
        <StatCard icon="🤖" label="Belum Dianalisis" value={stats.unlabeled} color="blue" />
      </div>

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Daftar Ulasan Produk</h2>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} ulasan</span>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-64 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400"
            placeholder="Cari produk, nama pelanggan, email, atau ulasan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
          >
            <option value="">Semua Produk</option>
            {products.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
          >
            <option value="">Semua Sentimen</option>
            <option value="positive">Positif</option>
            <option value="neutral">Netral</option>
            <option value="negative">Negatif</option>
            <option value="unlabeled">Belum Dianalisis</option>
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat ulasan...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[1100px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'Produk', 'Pelanggan', 'Rating', 'Ulasan', 'Sentimen', 'AI Confidence', 'Tanggal', 'AI Update', 'Aksi'].map((h) => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-24 text-center text-gray-400 dark:text-gray-500">
                      <div className="text-4xl mb-3">🧺</div>
                      <p className="text-lg font-bold">Tidak ada ulasan ditemukan.</p>
                    </td>
                  </tr>
                ) : filtered.map((r, i) => (
                  <tr key={r.reviewId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 text-slate-400 dark:text-slate-500 font-mono text-sm">{i + 1}</td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-slate-900 dark:text-white">{r.product?.productName ?? '—'}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-0.5">{r.product?.productId?.slice(0, 8)}...</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-slate-900 dark:text-white">{r.user?.name ?? '—'}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-0.5">{r.user?.email ?? '—'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-green-700 dark:text-green-400">{r.rating}/5</div>
                    </td>
                    <td className="px-6 py-4 max-w-[200px]">
                      {r.comment ? (
                        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-normal break-words">{r.comment}</p>
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600 font-mono text-xs">—</span>
                      )}
                      {(() => {
                        const imgs = r.images || (r.imageUrl ? [r.imageUrl] : []);
                        return imgs.length > 0 ? (
                          <div className="flex gap-1.5 mt-2 overflow-x-auto py-1">
                            {imgs.map((url, idx) => (
                              <img
                                key={idx}
                                src={url}
                                alt={`Foto ${idx + 1}`}
                                className="w-8 h-8 rounded-lg object-cover border border-gray-200 dark:border-gray-700 shrink-0"
                              />
                            ))}
                          </div>
                        ) : null;
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{r.sentimentEmoji ?? '🤖'}</span>
                        <StatusBadge status={(r.sentiment ?? 'unlabeled') as string} />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-black text-slate-700 dark:text-slate-300">{confidencePct(r.sentimentConfidence)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-700 dark:text-slate-300">{formatDate(r.createdAt)}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">{formatTime(r.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-700 dark:text-slate-300">{formatDate(r.sentimentUpdatedAt)}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">{formatTime(r.sentimentUpdatedAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      {r.sentiment ? (
                        <span className="text-xs text-slate-300 dark:text-slate-600 font-mono">—</span>
                      ) : (
                        <button
                          onClick={() => handleAnalyze(r.reviewId)}
                          disabled={analyzingId === r.reviewId || !(r.comment ?? '').trim()}
                          className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-black hover:bg-green-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {analyzingId === r.reviewId ? 'Menganalisis...' : 'Label AI'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
