'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/StatCard';
import CertificationReview from './CertificationReview';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Product {
  productId: string;
  productName: string;
  category: string;
  status: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
  description?: string | null;
  createdAt: string;
  supplier?: { farmName: string; farmLocation: string } | null;
  variety?: { name: string; plantType: string } | null;
  warehouse?: { name: string; location: string } | null;
}

interface Review {
  reviewId: string;
  rating: number;
  comment?: string | null;
  imageUrl?: string | null;
  images?: string[] | null;
  createdAt: string;
  sentiment?: string | null;
  sentimentConfidence?: number | null;
  sentimentEmoji?: string | null;
  sentimentUpdatedAt?: string | null;
  user?: { userId: string; name: string; email?: string } | null;
}

export default function AdminProductDetailPage() {
  const params = useParams();
  const productId = Array.isArray(params?.productId) ? params.productId[0] : params?.productId;

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadedProductId, setLoadedProductId] = useState<string | null>(null);
  const loading = loadedProductId !== productId;

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });

  useEffect(() => {
    if (!productId) return;
    const controller = new AbortController();
    Promise.all([
      fetch(`${API}/api/v1/product/${productId}`, { signal: controller.signal }).then((r) => r.json()),
      fetch(`${API}/api/v1/product/review/admin/all?productId=${productId}`, { headers: authH(), signal: controller.signal }).then((r) => r.json()),
    ])
      .then(([productRes, reviewRes]) => {
        if (controller.signal.aborted) return;
        setProduct(productRes?.data ?? null);
        setReviews(reviewRes?.data ?? []);
      })
      .catch((error) => { if (!controller.signal.aborted) console.error(error); })
      .finally(() => { if (!controller.signal.aborted) setLoadedProductId(productId); });
    return () => controller.abort();
  }, [productId]);

  const summary = useMemo(() => {
    const total = reviews.length;
    const positive = reviews.filter((r) => r.sentiment === 'positive').length;
    const neutral = reviews.filter((r) => r.sentiment === 'neutral').length;
    const negative = reviews.filter((r) => r.sentiment === 'negative').length;
    const unlabeled = reviews.filter((r) => !r.sentiment).length;
    const avgRating = total > 0 ? reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / total : 0;
    return { total, positive, neutral, negative, unlabeled, avgRating };
  }, [reviews]);

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
  const formatDate = (date?: string | null) => date ? new Date(date).toLocaleDateString('id-ID') : '—';
  const formatTime = (date?: string | null) => date ? new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
  const confidencePct = (v?: number | null) => (typeof v === 'number' ? `${Math.round(v * 100)}%` : '—');

  if (!productId) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6 text-gray-500">
        Produk tidak ditemukan.
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-400 font-medium">Detail produk dan ulasan pelanggan.</p>
          <h2 className="text-2xl font-black text-green-900 mt-2">{product?.productName ?? 'Detail Produk'}</h2>
        </div>
        <Link href="/admin/products" className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors">
          ← Kembali
        </Link>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat detail...</p>
        </div>
      ) : (
        <>
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-5 border-b border-gray-100 bg-slate-50">
              <div className="flex items-center gap-4">
                {product?.imageUrl ? (
                  <img src={product.imageUrl} alt={product.productName} className="w-16 h-16 rounded-2xl object-cover border border-gray-100" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl">🌱</div>
                )}
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={product?.category ?? 'other'} />
                    <StatusBadge status={product?.status ?? 'requested'} />
                  </div>
                  <p className="text-sm text-gray-400 mt-2 font-mono">ID: {product?.productId}</p>
                </div>
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Harga</span><span className="font-black text-green-700">{product?.price ? fmt(Number(product.price)) : '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Stok</span><span className="font-black text-slate-700">{product?.quantity ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Supplier</span><span className="font-bold text-slate-700">{product?.supplier?.farmName ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Lokasi Farm</span><span className="text-slate-600">{product?.supplier?.farmLocation ?? '—'}</span></div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Varietas</span><span className="font-bold text-slate-700">{product?.variety?.name ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Jenis</span><span className="text-slate-600">{product?.variety?.plantType ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Gudang</span><span className="text-slate-600">{product?.warehouse?.name ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 font-bold uppercase tracking-wider text-xs">Dibuat</span><span className="text-slate-600">{formatDate(product?.createdAt)}</span></div>
              </div>
              {product?.description && (
                <div className="lg:col-span-2 text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  {product.description}
                </div>
              )}
            </div>
          </div>

          <CertificationReview productId={productId} onReviewed={() => { fetch(`${API}/api/v1/product/${productId}`).then((res) => res.json()).then((json) => setProduct(json.data ?? null)).catch(console.error); }} />

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard icon="🧾" label="Total Ulasan" value={summary.total} color="blue" />
            <StatCard icon="⭐" label="Rata-rata Rating" value={summary.total ? summary.avgRating.toFixed(1) : '—'} color="yellow" />
            <StatCard icon="😊" label="Positif" value={summary.positive} color="green" />
            <StatCard icon="😐" label="Netral" value={summary.neutral} color="yellow" />
            <StatCard icon="😞" label="Negatif" value={summary.negative} color="red" />
          </div>

          <div className="bg-white text-slate-900 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-black text-green-900 text-lg">Ulasan Produk</h3>
              <span className="text-sm text-gray-400 font-bold bg-gray-100 px-3 py-1.5 rounded-xl">{reviews.length} ulasan</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[1000px]">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    {['#', 'Pelanggan', 'Rating', 'Ulasan', 'Sentimen', 'AI Confidence', 'Tanggal', 'AI Update'].map((h) => (
                      <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reviews.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-20 text-center text-gray-400">
                        <div className="text-4xl mb-3">🧺</div>
                        <p className="text-lg font-bold">Belum ada ulasan untuk produk ini.</p>
                      </td>
                    </tr>
                  ) : reviews.map((r, i) => (
                    <tr key={r.reviewId} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-slate-400 font-mono text-sm">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="font-black text-sm text-slate-900">{r.user?.name ?? '—'}</div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">{r.user?.email ?? '—'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-black text-sm text-green-700">{r.rating}/5</div>
                      </td>
                      <td className="px-6 py-4 max-w-[320px]">
                        {r.comment ? (
                          <p className="text-sm text-slate-700 line-clamp-2" title={r.comment}>{r.comment}</p>
                        ) : (
                          <span className="text-gray-300 font-mono text-xs">—</span>
                        )}
                        {(() => {
                          const imgs = r.images || (r.imageUrl ? [r.imageUrl] : []);
                          return imgs.length > 0 ? (
                            <div className="flex gap-1.5 mt-2 overflow-x-auto py-1">
                              {imgs.map((url, idx) => (
                                <a key={idx} href={url} target="_blank" rel="noreferrer" title="Lihat Foto Ulasan">
                                  <img
                                    src={url}
                                    alt={`Foto ulasan ${idx + 1}`}
                                    className="w-10 h-10 rounded-lg object-cover border border-gray-200 hover:scale-105 transition-transform shrink-0"
                                  />
                                </a>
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
                        <span className="text-sm font-black text-slate-700">{confidencePct(r.sentimentConfidence)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-700">{formatDate(r.createdAt)}</div>
                        <div className="text-xs text-slate-400 font-mono">{formatTime(r.createdAt)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-700">{formatDate(r.sentimentUpdatedAt)}</div>
                        <div className="text-xs text-slate-400 font-mono">{formatTime(r.sentimentUpdatedAt)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
