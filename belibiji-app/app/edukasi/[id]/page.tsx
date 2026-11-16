"use client";

import { use, useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import EducationCard from '@/app/components/EducationCard';
import ArticleContentRenderer from '@/app/components/ArticleContentRenderer';
import EducationReferences from '@/app/components/EducationReferences';
import { educationArticles as staticArticles, EducationArticle } from '@/lib/data/educationData';
import { getEducationArticleById, recordEducationView, toggleEducationLike } from '@/lib/api/education';
import { getToken } from '@/lib/api';
import {
  incrementArticleViews,
  getArticleViews,
  getArticleLikes,
  toggleArticleLike,
} from '@/lib/utils/educationStorage';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EducationDetailPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const articleId = resolvedParams.id;

  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [views, setViews] = useState<number | null>(null);
  const [likes, setLikes] = useState<number | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ref flag to ensure view count is incremented strictly ONCE per page visit
  const hasIncrementedRef = useRef(false);

  // Article state initialized with static fallback, then updated with live backend data
  const [article, setArticle] = useState<EducationArticle | null>(() => {
    return staticArticles.find((a) => a.id === articleId || a.slug === articleId) || null;
  });
  const [loadingArticle, setLoadingArticle] = useState<boolean>(() => {
    return !staticArticles.some((a) => a.id === articleId || a.slug === articleId);
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch live article from API
  useEffect(() => {
    let isMounted = true;
    setLoadingArticle((prev) => (!article ? true : prev));
    getEducationArticleById(articleId)
      .then((live) => {
        if (isMounted && live) {
          setArticle(live);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingArticle(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [articleId]);

  useEffect(() => {
    if (!article) return;

    // 1. Increment view count exactly once
    if (!hasIncrementedRef.current) {
      hasIncrementedRef.current = true;
      const updatedViews = incrementArticleViews(article.id, article.views || 0);
      setViews(updatedViews);

      // Record to backend API
      recordEducationView(article.id).then((serverViews) => {
        if (serverViews !== null) {
          setViews(serverViews);
        }
      });
    } else {
      setViews(getArticleViews(article.id, article.views || 0));
    }

    // 2. Fetch like data from storage
    const likeData = getArticleLikes(article.id, article.likes || 0);
    setLikes(likeData.likes);
    setIsLiked(likeData.isLiked);

    // 3. Check saved bookmark from localStorage
    const isSaved = localStorage.getItem(`belibiji_edu_saved_${article.id}`) === 'true';
    setSaved(isSaved);
  }, [article?.id]);

  const handleToggleLike = async () => {
    if (!article) return;
    const token = getToken();

    // Sesuai preferensi: Hanya user yang login yang dapat menekan Like ke database
    if (!token) {
      alert('Silakan login terlebih dahulu untuk menyukai materi edukasi ini.');
      return;
    }

    const updated = toggleArticleLike(article.id, likes ?? article.likes ?? 0);
    setLikes(updated.likes);
    setIsLiked(updated.isLiked);

    try {
      const res = await toggleEducationLike(article.id, token, updated.isLiked ? 'like' : 'unlike');
      if (res?.likes !== undefined) {
        setLikes(res.likes);
      }
    } catch (err) {
      console.error('Failed to toggle like on backend:', err);
      // Revert if API failed
      const reverted = toggleArticleLike(article.id, updated.likes);
      setLikes(reverted.likes);
      setIsLiked(reverted.isLiked);
    }
  };

  const handleToggleSave = () => {
    if (!article) return;
    const nextSaved = !saved;
    setSaved(nextSaved);
    localStorage.setItem(`belibiji_edu_saved_${article.id}`, nextSaved.toString());
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loadingArticle && !article) {
    return (
      <div className="bg-green-50 dark:bg-gray-900 min-h-screen flex flex-col justify-between transition-colors">
        <Header />
        <main className="max-w-4xl mx-auto px-5 py-8 w-full flex-1">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-8 animate-pulse">
            <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded-full mb-4" />
            <div className="h-10 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-xl mb-6" />
            <div className="h-12 w-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
          </div>
          <div className="h-80 w-full bg-gray-200 dark:bg-gray-800 rounded-3xl animate-pulse mb-8" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="bg-green-50 dark:bg-gray-900 min-h-screen flex flex-col justify-between transition-colors">
        <Header />
        <div className="max-w-md mx-auto text-center py-20 px-4">
          <div className="text-5xl mb-4">📖</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Materi Tidak Ditemukan</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Materi pembelajaran yang Anda cari mungkin telah dipindahkan atau belum tersedia.</p>
          <Link
            href="/edukasi"
            className="inline-block px-6 py-2.5 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 transition"
          >
            Kembali ke Edukasi
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Related articles
  const relatedArticles = staticArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  const currentViews = views !== null ? views : (article.views || 0);
  const currentLikes = likes !== null ? likes : (article.likes || 0);

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans flex flex-col justify-between transition-colors">
      <Header />

      {/* Breadcrumb & Navigation Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-center justify-between text-sm">
          <nav className="flex items-center gap-2 text-gray-500 dark:text-gray-400 overflow-hidden text-ellipsis whitespace-nowrap">
            <Link href="/" className="hover:text-green-600 transition">Home</Link>
            <span>/</span>
            <Link href="/edukasi" className="hover:text-green-600 transition">Edukasi</Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white font-semibold truncate max-w-[200px] md:max-w-xs">{article.title}</span>
          </nav>

          <Link
            href="/edukasi"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-300 hover:text-green-800 dark:hover:text-green-200 bg-green-100 dark:bg-gray-700 px-3.5 py-1.5 rounded-full transition"
          >
            ← Kembali ke Edukasi
          </Link>
        </div>
      </div>

      {/* Main Article Container */}
      <main className="max-w-4xl mx-auto px-5 py-8 w-full flex-1">
        {/* Article Header Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 font-medium bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400">
                <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
              </svg>
              {currentViews} tayangan
            </span>
          </div>

          <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
            {article.title}
          </h1>

          {/* Author info & Actions bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <img
                src={article.author?.avatar || '/asset/belibiji-logo.png'}
                alt={article.author?.name || 'Penulis'}
                className="w-11 h-11 rounded-full object-cover border-2 border-green-400"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/asset/belibiji-logo.png';
                }}
              />
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{article.author?.name || 'Pakar Agronomi'}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">{article.author?.role || 'Agronomist BeliBiji'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLike}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                  isLiked
                    ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 border-red-300 dark:border-red-700'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                <span>❤️ {currentLikes} Suka</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSave}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                  saved
                    ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                <span>{saved ? '★ Tersimpan' : '☆ Simpan'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 bg-white dark:bg-gray-700 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>🔗 {copied ? 'Tersalin!' : 'Bagikan'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        <div className="relative rounded-3xl overflow-hidden shadow-md mb-8 max-h-[420px] bg-gray-100 dark:bg-gray-700">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/asset/edukasi.png';
            }}
          />
        </div>

        {/* Key Takeaways Callout Box */}
        {article.keyPoints && article.keyPoints.length > 0 && (
          <div className="bg-emerald-50 dark:bg-gray-800 rounded-2xl p-6 border-2 border-emerald-300 dark:border-emerald-700 mb-8 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-300 font-bold text-base mb-3">
              <span className="text-xl">💡</span> Poin Kunci Pembelajaran
            </div>
            <ul className="space-y-2 text-sm text-gray-800 dark:text-gray-200 font-medium">
              {article.keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Step-by-Step Practical Guide */}
        {article.steps && article.steps.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <span>📋</span> Langkah-Langkah Praktik Langsung
            </h3>
            <div className="space-y-6">
              {article.steps.map((step) => (
                <div key={step.stepNumber} className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-green-500 text-white font-black flex items-center justify-center text-sm shadow-md shrink-0">
                    {step.stepNumber}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base mb-1">
                      {step.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full Article Content */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
          <div className="flex items-center gap-2 mb-6 pb-3 border-b border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white font-bold text-lg">
            <span>📖</span> Penjelasan Mendalam &amp; Sains Agronomi
          </div>
          <ArticleContentRenderer content={article.content} />
        </div>

        {/* Reference Links & YouTube Video Buttons */}
        <EducationReferences article={article} />

        {/* Marketplace CTA Banner */}
        {(() => {
          const getMarketplaceTarget = () => {
            if (!article) return { href: '/marketplace', label: 'Cari Benih di Marketplace', seedName: '' };
            const id = article.id;
            if (id === 'edu-1') return { href: '/marketplace/search?q=cabai', label: 'Beli Benih Cabai di Marketplace', seedName: 'Cabai' };
            if (id === 'edu-2') return { href: '/marketplace/search?q=tomat', label: 'Beli Benih Tomat di Marketplace', seedName: 'Tomat' };
            if (id === 'edu-3') return { href: '/marketplace/search?q=jagung', label: 'Beli Benih Jagung di Marketplace', seedName: 'Jagung' };
            if (id === 'edu-4') return { href: '/marketplace/search?q=pakcoy', label: 'Beli Benih Pakcoy di Marketplace', seedName: 'Pakcoy' };
            if (id === 'edu-5') return { href: '/marketplace/search?q=padi', label: 'Beli Benih Padi di Marketplace', seedName: 'Padi' };
            if (id === 'edu-6') return { href: '/marketplace/search?q=semangka', label: 'Beli Benih Semangka & Melon di Marketplace', seedName: 'Semangka & Melon' };
            return { href: '/marketplace', label: 'Cari Benih di Marketplace', seedName: '' };
          };

          const target = getMarketplaceTarget();
          return (
            <div className="bg-emerald-50 dark:bg-gray-800 rounded-3xl p-6 md:p-8 text-center border-2 border-emerald-200 dark:border-emerald-700 mb-12 shadow-sm">
              <div className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-xs">
                🌱
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Siap Mempraktikkan Panduan Ini?
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 max-w-lg mx-auto mb-6">
                {target.seedName
                  ? `Dapatkan benih unggul ${target.seedName} bersertifikasi resmi dan perlengkapan semai berkualitas langsung dari petani di Marketplace BeliBiji.`
                  : `Dapatkan benih unggul bersertifikasi resmi dan media tanam berkualitas langsung dari petani dan supplier terpercaya di Marketplace BeliBiji.`}
              </p>
              <div className="flex items-center justify-center">
                <Link
                  href={target.href}
                  className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-yellow-400 via-green-500 to-emerald-600 text-white font-bold text-base rounded-full shadow-lg hover:shadow-xl hover:brightness-105 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span>{target.label}</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          );
        })()}

        {/* Related Articles Section */}
        {relatedArticles.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                Materi Terkait Lainnya
              </h3>
              <Link href="/edukasi" className="text-sm font-semibold text-green-700 dark:text-green-400 hover:underline">
                Lihat Semua Panduan →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((rel) => (
                <EducationCard
                  key={rel.id}
                  article={rel}
                  onClick={(id) => router.push(`/edukasi/${id}`)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

