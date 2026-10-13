'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import { educationArticles, educationCategories, EducationArticle } from '@/lib/data/educationData';
import { getArticleViews, getArticleLikes } from '@/lib/utils/educationStorage';

export default function AdminEdukasiPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewsMap, setViewsMap] = useState<Record<string, number>>({});
  const [likesMap, setLikesMap] = useState<Record<string, number>>({});

  // Sync client-side views and likes from localStorage
  useEffect(() => {
    const vMap: Record<string, number> = {};
    const lMap: Record<string, number> = {};

    educationArticles.forEach((art) => {
      vMap[art.id] = getArticleViews(art.id, art.views || 0);
      lMap[art.id] = getArticleLikes(art.id, art.likes || 0).likes;
    });

    setViewsMap(vMap);
    setLikesMap(lMap);
  }, []);

  // Filtered articles
  const filteredArticles = useMemo(() => {
    return educationArticles.filter((art) => {
      const matchSearch =
        !search ||
        art.title.toLowerCase().includes(search.toLowerCase()) ||
        art.summary.toLowerCase().includes(search.toLowerCase()) ||
        art.author.name.toLowerCase().includes(search.toLowerCase()) ||
        art.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

      const matchCategory =
        selectedCategory === 'all' ||
        art.categorySlug === selectedCategory ||
        art.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchLevel = selectedLevel === 'all' || art.level === selectedLevel;

      return matchSearch && matchCategory && matchLevel;
    });
  }, [search, selectedCategory, selectedLevel]);

  // Statistics
  const stats = useMemo(() => {
    const totalArticles = educationArticles.length;
    const totalCategories = educationCategories.length - 1; // Exclude 'all'
    const totalViews = Object.values(viewsMap).reduce((acc, v) => acc + v, 0);
    const totalLikes = Object.values(likesMap).reduce((acc, l) => acc + l, 0);

    return { totalArticles, totalCategories, totalViews, totalLikes };
  }, [viewsMap, likesMap]);

  const handleOpenDetail = (art: EducationArticle) => {
    setActiveArticle(art);
    setModalOpen(true);
  };

  const getLevelBadgeClass = (level: string) => {
    switch (level) {
      case 'Pemula':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300';
      case 'Menengah':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300';
      case 'Mahir':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-xs mb-2">
            <span>🌱</span>
            <span>Knowledge Base BeliBiji</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Katalog Edukasi &amp; Panduan Tanam
          </h1>
          <p className="text-emerald-100 text-sm mt-1 max-w-xl">
            Kelola dan pantau seluruh materi panduan agronomi, parameter suhu/tanah, dan tips budidaya yang terhubung ke marketplace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/edukasi"
            target="_blank"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-white text-emerald-800 hover:bg-emerald-50 active:scale-95 transition-all shadow-md cursor-pointer"
          >
            <span>Buka Halaman Web</span>
            <span>↗</span>
          </Link>
        </div>
      </div>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          value={stats.totalArticles}
          label="Total Materi"
          icon="📚"
          color="green"
          sub="Artikel Panduan Aktif"
        />
        <StatCard
          value={stats.totalCategories}
          label="Topik / Kategori"
          icon="🏷️"
          color="blue"
          sub="Komoditas Tanaman"
        />
        <StatCard
          value={stats.totalViews}
          label="Total Pembaca"
          icon="👁️"
          color="yellow"
          sub="Views Terakumulasi"
        />
        <StatCard
          value={stats.totalLikes}
          label="Disukai Pembaca"
          icon="❤️"
          color="red"
          sub="Likes & Feedback"
        />
      </div>

      {/* Filters and Search Row */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="Cari judul artikel, topik, penulis, atau kata kunci..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
          />
          <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🔍</span>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-sm"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full md:w-auto px-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-200 font-semibold cursor-pointer"
        >
          {educationCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>

        {/* Level Filter */}
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          className="w-full md:w-auto px-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-200 font-semibold cursor-pointer"
        >
          <option value="all">Semua Tingkat</option>
          <option value="Pemula">Pemula</option>
          <option value="Menengah">Menengah</option>
          <option value="Mahir">Mahir</option>
        </select>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1000px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700 text-left">
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider w-12">#</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Artikel &amp; Panduan</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Kategori</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Parameter Tumbuh</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Penulis</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center">Statistik</th>
                <th className="px-5 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredArticles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center text-gray-400">
                    <div className="text-4xl mb-2">📖</div>
                    <p className="font-bold text-base">Tidak ada artikel edukasi yang cocok.</p>
                    <p className="text-xs text-gray-500 mt-1">Coba gunakan kata kunci atau filter lain.</p>
                  </td>
                </tr>
              ) : (
                filteredArticles.map((art, idx) => (
                  <tr key={art.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-5 py-4 font-mono text-gray-400 text-xs font-bold">
                      {idx + 1}
                    </td>

                    {/* Cover & Title */}
                    <td className="px-5 py-4 max-w-sm">
                      <div className="flex items-start gap-3.5">
                        <div className="w-16 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 shrink-0 relative border border-gray-200 dark:border-gray-600">
                          <img
                            src={art.imageUrl}
                            alt={art.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/asset/edukasi.png';
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getLevelBadgeClass(art.level)}`}>
                              {art.level}
                            </span>
                            <span className="text-[11px] text-gray-400">⏱️ {art.readTime}</span>
                          </div>
                          <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 leading-snug">
                            {art.title}
                          </h4>
                          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                            /{art.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Kategori */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                        {art.category}
                      </span>
                    </td>

                    {/* Parameter Tumbuh */}
                    <td className="px-5 py-4">
                      {art.growthParameters ? (
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                            <span>🌡️</span>
                            <span className="font-semibold">{art.growthParameters.temperature.split('(')[0]}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                            <span>💧</span>
                            <span className="font-semibold">{art.growthParameters.soilMoisture.split('(')[0]}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-[11px]">
                            <span>⏳</span>
                            <span>{art.growthParameters.germinationDays}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>

                    {/* Penulis */}
                    <td className="px-5 py-4">
                      <div className="text-xs">
                        <div className="font-bold text-gray-900 dark:text-white">{art.author.name}</div>
                        <div className="text-gray-400 text-[11px] line-clamp-1">{art.author.role}</div>
                      </div>
                    </td>

                    {/* Statistik */}
                    <td className="px-5 py-4 text-center">
                      <div className="inline-flex items-center gap-3 bg-gray-50 dark:bg-gray-700/60 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-700 text-xs">
                        <span title="Views" className="flex items-center gap-1 font-bold text-gray-700 dark:text-gray-300">
                          👁️ {viewsMap[art.id] ?? art.views ?? 0}
                        </span>
                        <span className="text-gray-300 dark:text-gray-600">|</span>
                        <span title="Likes" className="flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400">
                          ❤️ {likesMap[art.id] ?? art.likes ?? 0}
                        </span>
                      </div>
                    </td>

                    {/* Aksi */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(art)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
                        >
                          Detail
                        </button>
                        <Link
                          href={`/edukasi/${art.id}`}
                          target="_blank"
                          className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                          title="Buka Halaman Artikel"
                        >
                          ↗
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {activeArticle && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Detail Edukasi: ${activeArticle.title}`}
          maxWidth="max-w-2xl"
        >
          <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
            {/* Header Cover & Meta */}
            <div className="relative h-44 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 dark:border-gray-700">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/asset/edukasi.png';
                }}
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-xs">
                {activeArticle.level}
              </div>
            </div>

            {/* Title & Summary */}
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                <span>{activeArticle.category}</span>
                <span>•</span>
                <span>⏱️ {activeArticle.readTime}</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
                {activeArticle.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                {activeArticle.summary}
              </p>
            </div>

            {/* Growth Parameters */}
            {activeArticle.growthParameters && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                  Parameter Tumbuh Optimal
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">🌡️ Suhu:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeArticle.growthParameters.temperature}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">💧 Kelembapan:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeArticle.growthParameters.soilMoisture}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">⏳ Kecambah:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeArticle.growthParameters.germinationDays}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">📏 Kedalaman:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeArticle.growthParameters.plantingDepth}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">🧪 pH Tanah:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeArticle.growthParameters.phLevel}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-gray-400 block mb-0.5">☀️ Sinar:</span>
                    <span className="font-bold text-gray-900 dark:text-white line-clamp-1">{activeArticle.growthParameters.sunlight}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Key Points */}
            {activeArticle.keyPoints && activeArticle.keyPoints.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Poin Kunci Agronomi
                </h4>
                <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
                  {activeArticle.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Bottom */}
            <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700 gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 transition"
              >
                Tutup
              </button>
              <Link
                href={`/edukasi/${activeArticle.id}`}
                target="_blank"
                className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition inline-flex items-center gap-1.5"
              >
                <span>Baca Artikel Penuh</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
