'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '@/app/components/ConfirmDialog';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface SeedVariety {
  varietyId: string;
  name: string;
  plantType: string;
  originRegion?: string;
  conservationStatus?: string;
  description?: string;
  createdAt: string;
}

export default function SeedVarietiesPage() {
  const [varieties, setVarieties] = useState<SeedVariety[]>([]);
  const [filtered, setFiltered] = useState<SeedVariety[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [plantTypeFilter, setPlantTypeFilter] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    plantType: '',
    originRegion: '',
    conservationStatus: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  // Delete Confirm State
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);

  const fetchVarieties = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/v1/supply/seed-varieties`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const d = await r.json();
      const arr = d.data ?? [];
      setVarieties(arr);
      setFiltered(arr);
    } catch (err) {
      console.error('Failed to fetch varieties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVarieties();
  }, []);

  useEffect(() => {
    if (search || plantTypeFilter) {
      const q = search.toLowerCase();
      setFiltered(varieties.filter(v =>
        (q === '' || v.name.toLowerCase().includes(q) || v.plantType.toLowerCase().includes(q) || (v.originRegion ?? '').toLowerCase().includes(q)) &&
        (plantTypeFilter === '' || v.plantType === plantTypeFilter)
      ));
    } else {
      setFiltered(varieties);
    }
  }, [search, plantTypeFilter, varieties]);

  const uniquePlantTypes = Array.from(new Set(varieties.map(v => v.plantType)));

  const handleOpenModal = (variety?: SeedVariety) => {
    if (variety) {
      setEditingId(variety.varietyId);
      setFormData({
        name: variety.name,
        plantType: variety.plantType,
        originRegion: variety.originRegion || '',
        conservationStatus: variety.conservationStatus || '',
        description: variety.description || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        plantType: '',
        originRegion: '',
        conservationStatus: '',
        description: ''
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingId
        ? `${API}/api/v1/supply/seed-varieties/${editingId}`
        : `${API}/api/v1/supply/seed-varieties`;

      const method = editingId ? 'PATCH' : 'POST';

      const r = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData)
      });

      if (r.ok) {
        handleCloseModal();
        fetchVarieties();
        showToast('success', editingId ? 'Varietas berhasil diperbarui.' : 'Varietas berhasil ditambahkan.');
      } else {
        const errData = await r.json();
        showToast('error', errData.message || 'Gagal menyimpan data.');
      }
    } catch (err) {
      console.error('Submit error:', err);
      showToast('error', 'Terjadi kesalahan sistem.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    try {
      const r = await fetch(`${API}/api/v1/supply/seed-varieties/${deleteConfirm.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (r.ok) {
        fetchVarieties();
        showToast('success', 'Varietas berhasil dihapus.');
      } else {
        const errData = await r.json();
        showToast('error', errData.message || 'Gagal menghapus data.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      showToast('error', 'Terjadi kesalahan sistem.');
    } finally {
      setDeleteConfirm(null);
    }
  };

  return (
    <>
      {toast && (
        <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>
          {toast.msg}
        </div>
      )}

      <div className="mb-6">
        <p className="text-sm text-gray-400 font-medium">
          Kelola daftar varietas benih yang tersedia di sistem BeliBiji.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <h2 className="font-black text-green-900 text-lg" style={{ fontFamily: 'var(--font-dm-serif)' }}>Daftar Varietas Benih</h2>
            <span className="text-sm text-gray-400 font-bold bg-gray-100 px-3 py-1.5 rounded-xl">{filtered.length} Varietas</span>
            <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Daftar Varietas Benih</h2>
            <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} Varietas</span>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-black hover:bg-green-700 transition-all active:scale-95 shadow-lg shadow-green-100 dark:shadow-green-900/20"
          >
            ＋ Tambah Varietas
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-64 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400"
            placeholder="Cari nama benih, jenis, atau asal..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold min-w-40"
            value={plantTypeFilter}
            onChange={e => setPlantTypeFilter(e.target.value)}
          >
            <option value="">Semua Jenis Tanaman</option>
            {uniquePlantTypes.map(pt => (
              <option key={pt} value={pt}>{pt}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat data...</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">#</th>
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">Nama Benih</th>
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">Jenis Tanaman</th>
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">Asal Wilayah</th>
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">Status Konservasi</th>
                  <th className="px-4 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-24 text-center text-gray-400 dark:text-gray-500">
                      <div className="text-4xl mb-3">📤</div>
                      <p className="text-lg font-bold">Belum ada varietas benih.</p>
                    </td>
                  </tr>
                ) : filtered.map((v, i) => (
                  <tr key={v.varietyId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 font-mono text-sm w-8">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-black text-sm text-slate-900" style={{ fontFamily: 'var(--font-dm-serif)' }}>{v.name}</div>
                      {v.description && <div className="text-xs text-gray-400 line-clamp-1 mt-1">{v.description}</div>}
                      <div className="font-black text-sm text-slate-900 dark:text-white">{v.name}</div>
                      {v.description && <div className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1 mt-1">{v.description}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-3 py-1 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-[11px] font-black uppercase tracking-tight whitespace-nowrap">{v.plantType}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{v.originRegion || '—'}</td>
                    <td className="px-4 py-3">
                      {v.conservationStatus ? (
                        <span className="inline-block px-3 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[11px] font-black uppercase tracking-tight whitespace-nowrap">{v.conservationStatus}</span>
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600 font-bold">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(v)}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors active:scale-90 text-lg"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({ id: v.varietyId, name: v.name })}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors active:scale-90 text-lg"
                          title="Hapus"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal CRUD */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={handleCloseModal}
          />
          <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-[2rem] w-full max-w-lg shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-green-600 to-green-800 px-8 py-6">
              <h3 className="text-white font-black text-xl" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                {editingId ? '📝 Edit Varietas' : '🌱 Tambah Varietas Baru'}
              </h3>
              <p className="text-white/70 text-sm mt-1">
                Lengkapi informasi varietas benih di bawah ini.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1">Nama Varietas</label>
                <input
                  required
                  className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-gray-400"
                  placeholder="Contoh: Padi Rajalele"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1">Jenis Tanaman</label>
                <input
                  required
                  className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-gray-400"
                  placeholder="Contoh: Padi, Sayuran, Buah"
                  value={formData.plantType}
                  onChange={e => setFormData({ ...formData, plantType: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1">Asal Wilayah</label>
                  <input
                    className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-gray-400"
                    placeholder="Contoh: Jawa Tengah"
                    value={formData.originRegion}
                    onChange={e => setFormData({ ...formData, originRegion: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1">Status Konservasi</label>
                  <input
                    className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-gray-400"
                    placeholder="Contoh: Langka, Aman"
                    value={formData.conservationStatus}
                    onChange={e => setFormData({ ...formData, conservationStatus: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1">Deskripsi</label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all resize-none bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-gray-400"
                  placeholder="Tambahkan detail singkat..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-5 py-3 text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-[2] bg-green-600 hover:bg-green-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-sm font-black text-white px-5 py-3 rounded-2xl shadow-lg shadow-green-100 dark:shadow-green-900/20 transition-all active:scale-95"
                >
                  {submitting ? 'Menyimpan...' : (editingId ? 'Simpan Perubahan' : 'Tambah Varietas')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deletion Dialog */}
      {deleteConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin menghapus varietas "${deleteConfirm.name}"?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </>
  );
}
