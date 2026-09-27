"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import EducationCard from '@/app/components/EducationCard';
import { educationArticles, educationCategories, EducationArticle } from '@/lib/data/educationData';

function EdukasiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'time'>('newest');
  const [loading, setLoading] = useState(false);

  // Sync state if URL query params change
  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setSearchTerm(q);
    if (cat !== null) setSelectedCategory(cat);
  }, [searchParams]);

  // Handle enter key search redirect/update URL like marketplace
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
    router.push(newQueryString ? `/edukasi?${newQueryString}` : '/edukasi');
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

  // Filtered & Sorted Articles
  const filteredArticles = useMemo(() => {
    return educationArticles.filter((article) => {
      // Category filter
      const matchCategory =
        selectedCategory === 'all' ||
        article.categorySlug === selectedCategory ||
        article.category.toLowerCase() === selectedCategory.toLowerCase();

      // Difficulty level filter
      const matchLevel = selectedLevel === 'all' || article.level === selectedLevel;

      // Search keyword filter (title, summary, tags, category, author)
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.author.name.toLowerCase().includes(q) ||
        article.tags.some((tag) => tag.toLowerCase().includes(q));

      return matchCategory && matchLevel && matchSearch;
    }).sort((a, b) => {
      if (sortBy === 'popular') return b.views - a.views;
      if (sortBy === 'time') return parseInt(a.readTime) - parseInt(b.readTime);
      return b.id.localeCompare(a.id); // newest by default
    });
  }, [searchTerm, selectedCategory, selectedLevel, sortBy]);

  // Featured article (first item or most popular)
  const featuredArticle = educationArticles[0];

  return (
    <div className="bg-green-50 min-h-screen font-sans flex flex-col justify-between">
      <Header />

      {/* Hero Banner (mirip campaign tapi unique & fokus edukasi tani) */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-6 md:px-12 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.78), rgba(22, 101, 52, 0.65)), url('/asset/edukasi.png')",
        }}
      >
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-yellow-400/90 text-gray-900 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
            <span>🌱</span> Pusat Literasi & Edukasi Pertanian
          </div>
          <h1 className="text-4xl md:text-6xl mb-4 font-black tracking-tight leading-tight">
            Edukasi Beli<span className="text-green-400">Biji</span>
          </h1>
          <p className="text-base md:text-xl text-gray-100 max-w-2xl leading-relaxed">
            Tingkatkan produktivitas panen Anda dengan panduan budidaya benih unggul, teknologi modern, dan tips praktis langsung dari para ahli agribisnis.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="px-5 md:px-12 py-10 max-w-7xl mx-auto w-full flex-1">
        {/* Top Control Bar: Heading & Search Bar (Mirip Marketplace) */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Materi Pembelajaran
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Jelajahi panduan langkah demi langkah untuk setiap fase pertanian
            </p>
          </div>

          {/* Search Bar (mirip marketplace tapi diperkaya fitur clear & icon) */}
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Cari materi, benih, hama, pupuk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-11 pr-10 py-2.5 border-2 border-gray-300 rounded-full outline-none text-gray-900 placeholder:text-gray-500 focus:border-green-500 focus:ring-4 focus:ring-green-100 transition shadow-sm bg-white"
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
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-1 transition"
                title="Hapus pencarian"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Pills & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          {/* Scrollable Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {educationCategories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-green-600 text-white shadow-md shadow-green-200'
                      : 'bg-gray-50 text-gray-700 hover:bg-yellow-100 hover:text-yellow-800'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Level & Sort Filters */}
          <div className="flex items-center gap-3 self-end lg:self-auto text-xs">
            <div className="flex items-center gap-1">
              <span className="text-gray-500 font-medium">Tingkat:</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 font-medium text-gray-700 outline-none focus:border-green-500"
              >
                <option value="all">Semua Level</option>
                <option value="Pemula">Pemula</option>
                <option value="Menengah">Menengah</option>
                <option value="Mahir">Mahir</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-gray-500 font-medium">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 font-medium text-gray-700 outline-none focus:border-green-500"
              >
                <option value="newest">Terbaru</option>
                <option value="popular">Terpopuler</option>
                <option value="time">Durasi Singkat</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Summary & Total */}
        <div className="flex justify-between items-center mb-6 text-sm text-gray-600">
          <div>
            Menampilkan <span className="font-bold text-gray-900">{filteredArticles.length}</span> materi edukasi
            {searchTerm && (
              <span> untuk kata kunci &ldquo;<strong className="text-green-700">{searchTerm}</strong>&rdquo;</span>
            )}
          </div>
          {(searchTerm || selectedCategory !== 'all' || selectedLevel !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedLevel('all');
                router.push('/edukasi');
              }}
              className="text-xs text-red-600 hover:text-red-700 font-semibold underline"
            >
              Reset Semua Filter
            </button>
          )}
        </div>

        {/* Loading / Empty / Grid Results */}
        {loading ? (
          <div className="text-center py-24 text-gray-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-green-500 border-t-transparent mb-3"></div>
            <p>Memuat materi edukasi...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 my-6 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-yellow-50 text-yellow-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              🔍
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Tidak Ada Materi Ditemukan
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Kami tidak menemukan panduan edukasi yang cocok dengan &ldquo;{searchTerm}&rdquo;. Coba gunakan kata kunci lain atau pilih kategori berbeda.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedLevel('all');
                router.push('/edukasi');
              }}
              className="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-green-500 text-white font-bold rounded-full shadow-md hover:brightness-105 transition"
            >
              Tampilkan Semua Materi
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
        <div className="min-h-screen bg-green-50 flex items-center justify-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent"></div>
        </div>
      }
    >
      <EdukasiContent />
    </Suspense>
  );
}
