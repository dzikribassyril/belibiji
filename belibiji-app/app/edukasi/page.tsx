"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import EducationCard from '@/app/components/EducationCard';
import { educationArticles as staticArticles, educationCategories as staticCategories, EducationArticle } from '@/lib/data/educationData';
import { getEducationCategories, getEducationArticles, EducationCategoryItem } from '@/lib/api/education';
import { getArticleViews } from '@/lib/utils/educationStorage';

function EdukasiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<EducationCategoryItem[]>(staticCategories);
  const [articles, setArticles] = useState<EducationArticle[]>(staticArticles);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleStorageChange = () => {
      getEducationArticles().then((arts) => {
        setArticles(arts);
      });
    };
    window.addEventListener('belibiji_edu_storage_change', handleStorageChange);
    return () => window.removeEventListener('belibiji_edu_storage_change', handleStorageChange);
  }, []);

  // Sync state if URL query params change
  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setSearchTerm(q);
    if (cat !== null) setSelectedCategory(cat);
  }, [searchParams]);

  // Fetch categories & all articles once from API (filtering/sorting is done client-side)
  useEffect(() => {
    let isSubscribed = true;
    
    getEducationCategories().then((cats) => {
      if (isSubscribed && cats.length > 0) {
        setCategories(cats);
      }
    });

    setLoading(true);
    getEducationArticles()
      .then((arts) => {
        if (isSubscribed) {
          setArticles(arts);
        }
      })
      .finally(() => {
        if (isSubscribed) setLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  // Handle enter key search redirect/update URL
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      applySearchUrl(searchTerm, selectedCategory);
    }
  };

  const applySearchUrl = (query: string, category: string) => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category && category !== 'all') params.set('category', category);

    const newQueryString = params.toString();
    router.push(newQueryString ? `/edukasi?${newQueryString}` : '/edukasi', { scroll: false });
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    applySearchUrl('', selectedCategory);
  };

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    applySearchUrl(searchTerm, catId);
  };

  const handleCardClick = (articleId: string) => {
    router.push(`/edukasi/${articleId}`);
  };

  // Filtered & Sorted Articles (client verification & fallback)
  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      // Category filter
      const matchCategory =
        selectedCategory === 'all' ||
        article.categorySlug === selectedCategory ||
        article.category.toLowerCase() === selectedCategory.toLowerCase();

      // Search keyword filter (title, summary, tags, category, author)
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        (article.author?.name || (article as any).authorName || '').toLowerCase().includes(q) ||
        (article.tags && article.tags.some((tag) => tag.toLowerCase().includes(q)));

      return matchCategory && matchSearch;
    }).sort((a, b) => {
      if (sortBy === 'popular') {
        const viewsA = mounted ? getArticleViews(a.id, a.views || 0) : (a.views || 0);
        const viewsB = mounted ? getArticleViews(b.id, b.views || 0) : (b.views || 0);
        return viewsB - viewsA;
      }
      return b.id.localeCompare(a.id); // newest by default
    });
  }, [articles, searchTerm, selectedCategory, sortBy, mounted]);

  // Active category item
  const activeCategoryObj = categories.find((c) => c.id === selectedCategory || c.slug === selectedCategory) || categories[0] || { name: 'Semua', id: 'all', icon: '🌾' };

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans flex flex-col justify-between transition-colors">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-6 md:px-12 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.78), rgba(22, 101, 52, 0.65)), url('/asset/edukasi.png')",
        }}
      >
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 mb-4 rounded-full bg-yellow-400 text-gray-900 text-xs font-bold uppercase tracking-wider shadow-sm">
            <span>🌱</span> Pusat Literasi &amp; Edukasi Pertanian
          </div>
          <h1 className="text-4xl md:text-6xl mb-4 font-black tracking-tight leading-tight">
            Edukasi Beli<span className="text-green-400">Biji</span>
          </h1>
          <p className="text-base md:text-xl text-gray-100 max-w-2xl leading-relaxed">
            Kuasai cara menanam biji, manajemen kelembapan tanah, suhu perkecambahan, dan pemilihan jenis media tanam dari para ahli agribisnis.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="px-5 md:px-12 py-10 max-w-7xl mx-auto w-full flex-1">
        {/* Top Control Bar: Heading & Search Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Panduan Cara Menanam Biji
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Jelajahi panduan suhu, kelembapan tanah, jenis media tanam, dan teknik semai biji dari berbagai komoditas
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Cari biji, suhu, kelembapan, media tanam..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-11 pr-10 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-full outline-none text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30 transition shadow-sm bg-white dark:bg-gray-800"
            />
            {/* Search Icon */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
            {/* Clear Button */}
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full p-1 transition"
                title="Hapus pencarian"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Icon Buttons & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white dark:bg-gray-800 p-3.5 sm:p-4 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-700">
          {/* Icon-Only Buttons with Hover Tooltip */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const catId = cat.slug || cat.id;
              const isActive = selectedCategory === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => handleCategoryChange(catId)}
                  aria-label={cat.name}
                  className={`group relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-green-600 dark:bg-green-500 text-white shadow-md scale-105 ring-2 ring-green-400 dark:ring-green-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-100 dark:hover:bg-gray-600 hover:scale-105 border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  <span className="leading-none select-none">{cat.icon || '🌱'}</span>

                  {/* Custom Hover Tooltip */}
                  <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 dark:bg-gray-100 px-2.5 py-1 text-xs font-bold text-white dark:text-gray-900 opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100 z-20">
                    {cat.name}
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rotate-45 bg-gray-900 dark:bg-gray-100" />
                  </span>
                </button>
              );
            })}

            {/* Active Category Name */}
            <span className="text-xs font-bold text-gray-600 dark:text-gray-300 pl-2">
              {activeCategoryObj.name}
            </span>
          </div>

          {/* Sort Filter */}
          <div className="flex items-center gap-2 self-end sm:self-auto text-xs shrink-0">
            <span className="text-gray-500 dark:text-gray-400 font-medium">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular')}
              className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 font-semibold text-gray-700 dark:text-gray-200 outline-none focus:border-green-500 transition-colors cursor-pointer shadow-xs"
            >
              <option value="newest">✨ Terbaru</option>
              <option value="popular">🔥 Terpopuler</option>
            </select>
          </div>
        </div>

        {/* Summary Info (Without Reset Filter button) */}
        <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">
          Menampilkan <span className="font-bold text-gray-900 dark:text-white">{filteredArticles.length}</span> panduan menanam biji
          {searchTerm && (
            <span> untuk kata kunci &ldquo;<strong className="text-green-700 dark:text-green-400">{searchTerm}</strong>&rdquo;</span>
          )}
          {selectedCategory !== 'all' && !searchTerm && (
            <span> dalam kategori <strong className="text-green-700 dark:text-green-400">{activeCategoryObj.name}</strong></span>
          )}
        </div>

        {/* Grid Results / Loading / Empty State */}
        {loading && filteredArticles.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm animate-pulse">
                <div className="h-48 w-full rounded-2xl bg-gray-200 dark:bg-gray-700 mb-4" />
                <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700 mb-3" />
                <div className="h-6 w-3/4 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
                <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                <div className="h-8 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
              </div>
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 text-center shadow-sm border border-gray-100 dark:border-gray-700 my-6 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              🔍
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Tidak Ada Panduan Ditemukan
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Kami tidak menemukan panduan yang cocok dengan &ldquo;{searchTerm}&rdquo;. Coba gunakan kata kunci lain atau pilih ikon kategori berbeda.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                router.push('/edukasi', { scroll: false });
              }}
              className="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-green-500 text-white font-bold rounded-full shadow-md hover:brightness-105 transition cursor-pointer"
            >
              Tampilkan Semua Panduan
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <EducationCard
                key={article.id}
                article={article}
                onClick={handleCardClick}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function Edukasi() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent"></div>
        </div>
      }
    >
      <EdukasiContent />
    </Suspense>
  );
}
