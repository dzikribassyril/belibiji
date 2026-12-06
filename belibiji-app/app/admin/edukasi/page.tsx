'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import {
  educationArticles as staticArticles,
  educationCategories as staticCategories,
  EducationArticle,
} from '@/lib/data/educationData';
import {
  getEducationArticles,
  getEducationCategories,
  getEducationAdminStats,
  createEducationArticle,
  updateEducationArticle,
  deleteEducationArticle,
  EducationCategoryItem,
  EducationStats,
} from '@/lib/api/education';
import { getToken } from '@/lib/api';
import { getArticleViews, getArticleLikes } from '@/lib/utils/educationStorage';

interface FormState {
  id?: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  summary: string;
  content: string;
  readTime: string;
  imageUrl: string;
  imageFile?: File | null;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  tags: string;
  keyPoints: string;
  steps: NonNullable<EducationArticle['steps']>;
  temperature: string;
  soilMoisture: string;
  soilType: string;
  phLevel: string;
  sunlight: string;
  germinationDays: string;
  plantingDepth: string;
  wateringFrequency: string;
}

const defaultFormData: FormState = {
  title: '',
  slug: '',
  categoryId: 'benih-biji',
  categoryName: 'Cara Menanam Biji',
  summary: '',
  content: '',
  readTime: '5 mnt baca',
  imageUrl: '',
  imageFile: null,
  authorName: 'Tim Agronomist BeliBiji',
  authorRole: 'Spesialis Budidaya Benih',
  authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  tags: 'Benih, Persemaian, Suhu Semai',
  keyPoints: 'Perhatikan kelembapan media tanam tidak becek\nJaga suhu optimal persemaian',
  steps: [],
  temperature: '25°C – 32°C',
  soilMoisture: '60% – 70%',
  soilType: 'Tanah gembur lempung + kompos matang',
  phLevel: '6.0 – 6.8',
  sunlight: 'Matahari penuh 6–8 jam',
  germinationDays: '5 – 10 hari',
  plantingDepth: '0.5 – 1.0 cm',
  wateringFrequency: '1–2 kali sehari',
};

export default function AdminEdukasiPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(null);
  const [modalDetailOpen, setModalDetailOpen] = useState(false);
  const [modalFormOpen, setModalFormOpen] = useState(false);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [formData, setFormData] = useState<FormState>(defaultFormData);
  const [articleToDelete, setArticleToDelete] = useState<EducationArticle | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [viewsMap, setViewsMap] = useState<Record<string, number>>({});
  const [likesMap, setLikesMap] = useState<Record<string, number>>({});
  const [articles, setArticles] = useState<EducationArticle[]>(staticArticles);
  const [categories, setCategories] = useState<EducationCategoryItem[]>(staticCategories);
  const [adminStats, setAdminStats] = useState<EducationStats | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = () => {
    const token = getToken();

    getEducationArticles().then((arts) => {
      setArticles(arts);
    });

    getEducationCategories().then((cats) => {
      if (cats.length > 0) {
        setCategories(cats);
      }
    });

    if (token) {
      getEducationAdminStats(token).then((st) => {
        if (st) {
          setAdminStats(st);
        }
      });
    }
  };

  useEffect(() => {
    loadData();

    const handleStorageChange = () => {
      loadData();
    };
    window.addEventListener('belibiji_edu_storage_change', handleStorageChange);
    return () => window.removeEventListener('belibiji_edu_storage_change', handleStorageChange);
  }, []);

  // Sync client-side views & likes
  useEffect(() => {
    const vMap: Record<string, number> = {};
    const lMap: Record<string, number> = {};

    articles.forEach((art) => {
      const localV = getArticleViews(art.id, art.views || 0);
      const localL = getArticleLikes(art.id, art.likes || 0).likes;
      vMap[art.id] = Math.max(localV, art.views || 0);
      lMap[art.id] = Math.max(localL, art.likes || 0);
    });

    setViewsMap(vMap);
    setLikesMap(lMap);
  }, [articles]);

  // Filtered articles
  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      const matchSearch =
        !search ||
        art.title.toLowerCase().includes(search.toLowerCase()) ||
        art.summary.toLowerCase().includes(search.toLowerCase()) ||
        (art.author?.name || (art as any).authorName || '').toLowerCase().includes(search.toLowerCase()) ||
        (art.tags && art.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())));

      const matchCategory =
        selectedCategory === 'all' ||
        art.categorySlug === selectedCategory ||
        art.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchSearch && matchCategory;
    });
  }, [articles, search, selectedCategory]);

  // Statistics calculation
  const stats = useMemo(() => {
    if (adminStats) {
      return adminStats;
    }
    const totalArticles = articles.length;
    const totalCategories = categories.filter((c) => c.id !== 'all' && c.slug !== 'all').length;
    const totalViews = Object.values(viewsMap).reduce((acc, v) => acc + v, 0);
    const totalLikes = Object.values(likesMap).reduce((acc, l) => acc + l, 0);

    return { totalArticles, totalCategories, totalViews, totalLikes };
  }, [adminStats, articles, categories, viewsMap, likesMap]);

  // Detail Modal
  const handleOpenDetail = (art: EducationArticle) => {
    setActiveArticle(art);
    setModalDetailOpen(true);
  };

  // Create Modal
  const handleOpenCreate = () => {
    setFormMode('create');
    setFormData(defaultFormData);
    setFilePreview(null);
    setModalFormOpen(true);
  };

  // Edit Modal
  const handleOpenEdit = (art: EducationArticle) => {
    setFormMode('edit');
    setFormData({
      id: art.id,
      title: art.title,
      slug: art.slug,
      categoryId: art.categorySlug || 'benih-biji',
      categoryName: art.category,
      summary: art.summary,
      content: art.content,
      readTime: art.readTime || '5 mnt baca',
      imageUrl: art.imageUrl || '',
      imageFile: null,
      authorName: art.author?.name || '',
      authorRole: art.author?.role || '',
      authorAvatar: art.author?.avatar || '',
      tags: art.tags ? art.tags.join(', ') : '',
      keyPoints: art.keyPoints ? art.keyPoints.join('\n') : '',
      steps: art.steps ?? [],
      temperature: art.growthParameters?.temperature || '',
      soilMoisture: art.growthParameters?.soilMoisture || '',
      soilType: art.growthParameters?.soilType || '',
      phLevel: art.growthParameters?.phLevel || '',
      sunlight: art.growthParameters?.sunlight || '',
      germinationDays: art.growthParameters?.germinationDays || '',
      plantingDepth: art.growthParameters?.plantingDepth || '',
      wateringFrequency: art.growthParameters?.wateringFrequency || '',
    });
    setFilePreview(null);
    setModalFormOpen(true);
  };

  const handleAddStep = () => {
    setFormData((prev) => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          stepNumber: Math.max(0, ...prev.steps.map((step) => step.stepNumber)) + 1,
          title: '',
          description: '',
        },
      ],
    }));
  };

  const handleChangeStep = (stepNumber: number, field: 'title' | 'description', value: string) => {
    setFormData((prev) => ({
      ...prev,
      steps: prev.steps.map((step) =>
        step.stepNumber === stepNumber ? { ...step, [field]: value } : step
      ),
    }));
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Ukuran foto maksimal 5MB.');
      return;
    }
    setFormData((prev) => ({ ...prev, imageFile: file }));
    setFilePreview(URL.createObjectURL(file));
  };

  // Submit Create or Edit Form
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim() || !formData.content.trim()) {
      showToast('error', 'Mohon lengkapi judul, ringkasan, dan isi materi.');
      return;
    }

    const steps = formData.steps.map((step, index) => ({
      stepNumber: index + 1,
      title: step.title.trim(),
      description: step.description.trim(),
    }));
    const incompleteStep = steps.find((step) => !step.title || !step.description);
    if (incompleteStep) {
      showToast('error', `Lengkapi judul dan deskripsi langkah ${incompleteStep.stepNumber}.`);
      return;
    }

    setIsSubmitting(true);
    const token = getToken();

    const tagsArray = formData.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const keyPointsArray = formData.keyPoints
      .split('\n')
      .map((k) => k.trim())
      .filter(Boolean);

    const categoryObj = categories.find((c) => (c.slug || c.id) === formData.categoryId);

    const payload = {
      title: formData.title.trim(),
      slug:
        formData.slug.trim() ||
        formData.title
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-'),
      categoryId: categoryObj?.id ?? formData.categoryId,
      category: categoryObj?.name || formData.categoryName || 'Cara Menanam Biji',
      categorySlug: formData.categoryId,
      summary: formData.summary.trim(),
      content: formData.content.trim(),
      readTime: formData.readTime.trim() || '5 mnt baca',
      imageUrl: formData.imageUrl.trim() || (formData.imageFile ? '' : 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80'),
      imageFile: formData.imageFile,
      authorName: formData.authorName.trim() || 'Pakar Agronomi BeliBiji',
      authorRole: formData.authorRole.trim() || 'Spesialis Budidaya',
      authorAvatar: formData.authorAvatar.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      tags: tagsArray,
      keyPoints: keyPointsArray,
      steps,
      growthParameters: {
        seedType: formData.title,
        temperature: formData.temperature,
        soilMoisture: formData.soilMoisture,
        soilType: formData.soilType,
        phLevel: formData.phLevel,
        sunlight: formData.sunlight,
        germinationDays: formData.germinationDays,
        plantingDepth: formData.plantingDepth,
        wateringFrequency: formData.wateringFrequency,
      },
    };

    try {
      if (formMode === 'create') {
        const created = await createEducationArticle(payload, token);
        if (created) {
          setArticles((prev) => [created, ...prev.filter((a) => a.id !== created.id)]);
          showToast('success', 'Materi edukasi baru berhasil ditambahkan!');
        }
      } else if (formMode === 'edit' && formData.id) {
        const updated = await updateEducationArticle(formData.id, payload, token);
        if (updated) {
          setArticles((prev) =>
            prev.map((a) => (a.id === formData.id ? { ...a, ...updated } : a))
          );
          const savedSteps = updated.steps ?? [];
          if (steps.length !== savedSteps.length || steps.some((step, index) =>
            step.stepNumber !== savedSteps[index].stepNumber ||
            step.title !== savedSteps[index].title ||
            step.description !== savedSteps[index].description
          )) {
            showToast('error', 'Server belum menyimpan perubahan langkah praktik. Isian tetap tersedia.');
            return;
          }
          showToast('success', 'Perubahan materi edukasi berhasil disimpan!');
        }
      }
      setModalFormOpen(false);
    } catch (err) {
      console.error('Error submitting article:', err);
      showToast('error', err instanceof Error && !(err instanceof TypeError) ? err.message : 'Gagal menyimpan artikel. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Confirmation Modal
  const handleOpenDelete = (art: EducationArticle) => {
    setArticleToDelete(art);
    setModalDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!articleToDelete) return;
    setIsSubmitting(true);
    const token = getToken();

    try {
      const success = await deleteEducationArticle(articleToDelete.id, token);
      if (success) {
        setArticles((prev) => prev.filter((a) => a.id !== articleToDelete.id));
        showToast('success', `Materi "${articleToDelete.title}" berhasil dihapus.`);
      } else {
        showToast('error', 'Gagal menghapus materi edukasi.');
      }
    } catch (err) {
      console.error('Error deleting article:', err);
      showToast('error', 'Gagal menghapus materi.');
    } finally {
      setIsSubmitting(false);
      setModalDeleteOpen(false);
      setArticleToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-[300] px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-bold text-white transition-all transform animate-in slide-in-from-top-4 ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        >
          <span>{toast.type === 'success' ? '✅' : '⚠️'}</span>
          <span>{toast.message}</span>
        </div>
      )}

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

      {/* Action Row: Filters, Search & Add Button */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Cari judul artikel, topik, penulis, atau kata kunci..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 text-sm bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
          />
          <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🔍</span>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-sm cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Kategori & Tombol Tambah */}
        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2.5 text-xs bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-200 font-semibold cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat.slug || cat.id} value={cat.slug || cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>

          {/* Create Button */}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold text-xs rounded-xl shadow-md shadow-green-600/20 flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
          >
            <span>➕</span>
            <span>Tambah Materi</span>
          </button>
        </div>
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
                            <span className="font-semibold">{art.growthParameters.temperature?.split('(')[0] || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                            <span>💧</span>
                            <span className="font-semibold">{art.growthParameters.soilMoisture?.split('(')[0] || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-[11px]">
                            <span>⏳</span>
                            <span>{art.growthParameters.germinationDays || '—'}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>

                    {/* Penulis */}
                    <td className="px-5 py-4">
                      <div className="text-xs">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {art.author?.name || (art as any).authorName || 'Pakar Agronomi'}
                        </div>
                        <div className="text-gray-400 text-[11px] line-clamp-1">
                          {art.author?.role || (art as any).authorRole || 'Spesialis Budidaya'}
                        </div>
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

                    {/* Aksi CRUD */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Detail Preview */}
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(art)}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 transition cursor-pointer"
                          title="Preview Detail"
                        >
                          Detail
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(art)}
                          className="p-1.5 rounded-xl text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 transition cursor-pointer text-xs"
                          title="Edit Materi"
                        >
                          ✏️
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(art)}
                          className="p-1.5 rounded-xl text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 transition cursor-pointer text-xs"
                          title="Hapus Materi"
                        >
                          🗑️
                        </button>

                        {/* Public View Link */}
                        <Link
                          href={`/edukasi/${art.id}`}
                          target="_blank"
                          className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-xs"
                          title="Buka Halaman Publik"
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
          open={modalDetailOpen}
          onClose={() => setModalDetailOpen(false)}
          title={`Detail Edukasi: ${activeArticle.title}`}
          maxWidth="max-w-2xl"
        >
          <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
            <div className="relative h-44 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 dark:border-gray-700">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/asset/edukasi.png';
                }}
              />
            </div>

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

            <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700 gap-3">
              <button
                type="button"
                onClick={() => setModalDetailOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 transition cursor-pointer"
              >
                Tutup
              </button>
              <Link
                href={`/edukasi/${activeArticle.id}`}
                target="_blank"
                className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition inline-flex items-center gap-1.5"
              >
                <span>Buka di Tab Baru</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </Modal>
      )}

      {/* Create / Edit Modal Form */}
      <Modal
        open={modalFormOpen}
        onClose={() => setModalFormOpen(false)}
        title={formMode === 'create' ? 'Tambah Materi Edukasi Baru' : 'Edit Materi Edukasi'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmitForm} className="space-y-5 p-2">
          {/* Section 1: Informasi Utama */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b pb-1 border-gray-200 dark:border-gray-700">
              1. Informasi Utama
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Judul Materi Panduan *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => {
                    const titleVal = e.target.value;
                    const autoSlug = titleVal
                      .toLowerCase()
                      .replace(/[^\w\s-]/g, '')
                      .replace(/\s+/g, '-');
                    setFormData((prev) => ({
                      ...prev,
                      title: titleVal,
                      slug: formMode === 'create' ? autoSlug : prev.slug,
                    }));
                  }}
                  placeholder="Contoh: Panduan Menanam Benih Cabai..."
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Slug URL *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="panduan-menanam-biji-cabai"
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Kategori Tanaman *
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => {
                    const selectedVal = e.target.value;
                    const catObj = categories.find((c) => (c.slug || c.id) === selectedVal);
                    setFormData((prev) => ({
                      ...prev,
                      categoryId: selectedVal,
                      categoryName: catObj?.name || 'Umum',
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {categories
                    .filter((c) => c.id !== 'all' && c.slug !== 'all')
                    .map((cat) => (
                      <option key={cat.slug || cat.id} value={cat.slug || cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Estimasi Waktu Baca
                </label>
                <input
                  type="text"
                  value={formData.readTime}
                  onChange={(e) => setFormData((prev) => ({ ...prev, readTime: e.target.value }))}
                  placeholder="5 mnt baca"
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Foto / Gambar Cover Artikel
                </label>
                
                {/* Upload File Box */}
                <div className="space-y-3">
                  <div className="border-2 border-dashed border-emerald-300 dark:border-gray-600 rounded-2xl p-4 bg-emerald-50/30 dark:bg-gray-800/50 hover:bg-emerald-50/60 transition-colors flex flex-col sm:flex-row items-center gap-4">
                    {/* Thumbnail preview */}
                    <div className="w-24 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shrink-0 relative flex items-center justify-center shadow-xs">
                      {filePreview || formData.imageUrl ? (
                        <img
                          src={filePreview || formData.imageUrl}
                          alt="Cover Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/asset/edukasi.png';
                          }}
                        />
                      ) : (
                        <span className="text-2xl text-gray-400">🖼️</span>
                      )}
                    </div>

                    {/* File chooser controls */}
                    <div className="flex-1 text-center sm:text-left">
                      <div className="flex flex-wrap items-center gap-2 mb-1 justify-center sm:justify-start">
                        <label className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs flex items-center gap-1.5">
                          <span>📁</span>
                          <span>{formData.imageFile ? 'Ganti File Gambar' : 'Pilih File Gambar'}</span>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleFileSelected}
                            className="hidden"
                          />
                        </label>
                        {formData.imageFile && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, imageFile: null }));
                              setFilePreview(null);
                            }}
                            className="px-3 py-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            ✕ Hapus Pilihan
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {formData.imageFile
                          ? `File terpilih: ${formData.imageFile.name} (${(formData.imageFile.size / 1024).toFixed(0)} KB)`
                          : 'Format didukung: JPG, PNG, WEBP (Maksimal 5MB). Otomatis diunggah ke Supabase Storage.'}
                      </p>
                    </div>
                  </div>

                  {/* Optional URL input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1">
                      Atau masukkan URL gambar langsung (opsional jika tidak memilih file):
                    </label>
                    <input
                      type="text"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Penulis */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b pb-1 border-gray-200 dark:border-gray-700">
              2. Data Penulis / Pakar Agronomi
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Nama Penulis</label>
                <input
                  type="text"
                  value={formData.authorName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, authorName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Peran / Profesi</label>
                <input
                  type="text"
                  value={formData.authorRole}
                  onChange={(e) => setFormData((prev) => ({ ...prev, authorRole: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Avatar URL</label>
                <input
                  type="text"
                  value={formData.authorAvatar}
                  onChange={(e) => setFormData((prev) => ({ ...prev, authorAvatar: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Parameter Tumbuh Optimal */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b pb-1 border-gray-200 dark:border-gray-700">
              3. Parameter Tumbuh &amp; Agronomi Optimal
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Suhu Ideal</label>
                <input
                  type="text"
                  value={formData.temperature}
                  onChange={(e) => setFormData((prev) => ({ ...prev, temperature: e.target.value }))}
                  placeholder="25°C – 32°C"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Kelembapan</label>
                <input
                  type="text"
                  value={formData.soilMoisture}
                  onChange={(e) => setFormData((prev) => ({ ...prev, soilMoisture: e.target.value }))}
                  placeholder="60% – 70%"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Masa Kecambah</label>
                <input
                  type="text"
                  value={formData.germinationDays}
                  onChange={(e) => setFormData((prev) => ({ ...prev, germinationDays: e.target.value }))}
                  placeholder="5 – 10 hari"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">pH Tanah</label>
                <input
                  type="text"
                  value={formData.phLevel}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phLevel: e.target.value }))}
                  placeholder="6.0 – 6.8"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Kedalaman Semai</label>
                <input
                  type="text"
                  value={formData.plantingDepth}
                  onChange={(e) => setFormData((prev) => ({ ...prev, plantingDepth: e.target.value }))}
                  placeholder="0.5 – 1.0 cm"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Penyiraman</label>
                <input
                  type="text"
                  value={formData.wateringFrequency}
                  onChange={(e) => setFormData((prev) => ({ ...prev, wateringFrequency: e.target.value }))}
                  placeholder="1-2 kali sehari"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-0.5">Media Tanam</label>
                <input
                  type="text"
                  value={formData.soilType}
                  onChange={(e) => setFormData((prev) => ({ ...prev, soilType: e.target.value }))}
                  placeholder="Campuran tanah topsoil + sekam bakar"
                  className="w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Ringkasan, Poin Kunci, Konten Lengkap */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b pb-1 border-gray-200 dark:border-gray-700">
              4. Konten Panduan Edukasi
            </h4>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Ringkasan Materi (Summary) *
              </label>
              <textarea
                required
                rows={2}
                value={formData.summary}
                onChange={(e) => setFormData((prev) => ({ ...prev, summary: e.target.value }))}
                placeholder="Penjelasan singkat mengenai materi ini..."
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Poin-Poin Kunci (Pisahkan dengan baris baru)
              </label>
              <textarea
                rows={2}
                value={formData.keyPoints}
                onChange={(e) => setFormData((prev) => ({ ...prev, keyPoints: e.target.value }))}
                placeholder="Poin penting 1&#10;Poin penting 2"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Isi Panduan Lengkap * (Mendukung Teks Panjang &amp; Sub-judul)
              </label>
              <textarea
                required
                rows={6}
                value={formData.content}
                onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Tuliskan isi panduan lengkap di sini..."
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Tags (Pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
                placeholder="Benih, Cabai, Persemaian"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend className="w-full text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b pb-1 border-gray-200 dark:border-gray-700">
              Langkah-Langkah Praktik Langsung
            </legend>
            {formData.steps.map((step, index) => (
              <div key={step.stepNumber} className="space-y-2 rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300">Langkah {index + 1}</h5>
                  <button
                    type="button"
                    aria-label={`Hapus langkah ${index + 1}`}
                    onClick={() => setFormData((prev) => ({
                      ...prev,
                      steps: prev.steps.filter((item) => item.stepNumber !== step.stepNumber),
                    }))}
                    className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                  Judul Langkah
                  <input
                    type="text"
                    required
                    value={step.title}
                    onChange={(e) => handleChangeStep(step.stepNumber, 'title', e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm font-normal bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                  Deskripsi Langkah
                  <textarea
                    required
                    rows={3}
                    value={step.description}
                    onChange={(e) => handleChangeStep(step.stepNumber, 'description', e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm font-normal bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddStep}
              className="px-3 py-2 rounded-lg text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 cursor-pointer"
            >
              + Tambah Langkah
            </button>
          </fieldset>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setModalFormOpen(false)}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md transition cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block animate-spin">⏳</span>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>{formMode === 'create' ? 'Tambah Materi' : 'Simpan Perubahan'}</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      {articleToDelete && (
        <Modal
          open={modalDeleteOpen}
          onClose={() => setModalDeleteOpen(false)}
          title="Konfirmasi Hapus Materi"
          maxWidth="max-w-md"
        >
          <div className="p-4 space-y-4 text-center">
            <div className="w-14 h-14 bg-red-100 dark:bg-red-950/40 text-red-600 rounded-full flex items-center justify-center text-2xl mx-auto">
              🗑️
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white text-base">
                Hapus &ldquo;{articleToDelete.title}&rdquo;?
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
                Materi edukasi ini akan dihapus dari daftar sistem. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalDeleteOpen(false)}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
