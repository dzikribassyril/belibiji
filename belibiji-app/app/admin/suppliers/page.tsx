'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '@/app/components/ConfirmDialog';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Supplier {
  supplierId: string;
  farmName: string;
  farmLocation: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  createdAt: string;
  user: { name: string; email: string; phone?: string };
}

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filtered, setFiltered] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [selected, setSelected] = useState<Supplier | null>(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Review Confirm State
  const [reviewConfirm, setReviewConfirm] = useState<{ id: string; status: 'verified' | 'rejected'; name: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API}/api/v1/supply/admin/suppliers`, { headers: authH() }).then(r => r.json()),
      fetch(`${API}/api/v1/user/admin`, { headers: authH() }).then(r => r.json())
    ]).then(([supData, userData]) => {
      const supArr = supData.data ?? [];
      const userArr = userData.data ?? [];
      setUsers(userArr);
      setSuppliers(supArr);
      setFiltered(supArr);
    })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const getU = (s: any) => users.find(u => u.userId === s.userId);

  useEffect(() => {
    if (selected) {
      const u = getU(selected);
      if (u) setSelectedUserDetails(u);
    }
  }, [selected, users]);

  useEffect(() => {
    let r = suppliers;
    if (search) { const q = search.toLowerCase(); r = r.filter(s => s.farmName.toLowerCase().includes(q) || s.user?.name?.toLowerCase().includes(q) || s.farmLocation.toLowerCase().includes(q)); }
    if (statusFilter) r = r.filter(s => s.verificationStatus === statusFilter);
    setFiltered(r);
  }, [search, statusFilter, suppliers]);

  const review = async () => {
    if (!reviewConfirm) return;
    const { id, status } = reviewConfirm;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/supply/admin/suppliers/${id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: JSON.stringify({ verificationStatus: status }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', `Supplier berhasil ${status === 'verified' ? 'diverifikasi' : 'ditolak'}.`);
      setSelected(null);
      load();
    } catch (e: unknown) {
      showToast('error', e instanceof Error ? e.message : 'Gagal memperbarui status.');
    } finally {
      setSaving(false);
      setReviewConfirm(null);
    }
  };

  const counts = {
    pending: suppliers.filter(s => s.verificationStatus === 'pending').length,
    verified: suppliers.filter(s => s.verificationStatus === 'verified').length,
    rejected: suppliers.filter(s => s.verificationStatus === 'rejected').length,
  };

  const pills = [
    { label: 'Semua', count: suppliers.length, val: '', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700' },
    { label: 'Pending', count: counts.pending, val: 'pending', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' },
    { label: 'Terverifikasi', count: counts.verified, val: 'verified', cls: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' },
    { label: 'Ditolak', count: counts.rejected, val: 'rejected', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800' },
  ];

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Kelola pengajuan dan verifikasi supplier produk benih.</p>

      {toast && (
        <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>
          {toast.msg}
        </div>
      )}

      {/* Status pills */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {pills.map(p => (
          <button
            key={p.val}
            onClick={() => setStatusFilter(statusFilter === p.val ? '' : p.val)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${statusFilter === p.val ? p.cls : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            {p.label} <span className="font-black ml-1">{p.count}</span>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Daftar Supplier</h2>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} supplier</span>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-56 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500"
            placeholder="Cari nama farm, lokasi..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center"><div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" /><p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat supplier...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'Nama Farm', 'Petani', 'Lokasi', 'Status', 'Didaftarkan', 'Aksi'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">🌾</div>
                    <p className="text-lg font-bold">Tidak ada supplier ditemukan.</p>
                  </td></tr>
                ) : filtered.map((s, i) => {
                  const u = getU(s);
                  return (
                    <tr key={s.supplierId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-sm">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="font-black text-sm text-slate-900 dark:text-white">{s.farmName}</div>
                        <div className="font-mono text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">📍 {s.farmLocation}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{u?.name || s.user?.name || '—'}</div>
                        <div className="font-mono text-xs text-slate-400 dark:text-slate-500">{u?.email || s.user?.email || '—'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{s.farmLocation}</td>
                      <td className="px-6 py-4"><StatusBadge status={s.verificationStatus} /></td>
                      <td className="px-6 py-4 font-mono text-sm text-slate-400 dark:text-slate-500">{new Date(s.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => setSelected(s)} className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-xs font-bold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Detail</button>
                          {s.verificationStatus === 'pending' && (
                            <>
                              <button onClick={() => setReviewConfirm({ id: s.supplierId, status: 'verified', name: s.farmName })} disabled={saving} className="px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors disabled:opacity-50">✓ Setujui</button>
                              <button onClick={() => setReviewConfirm({ id: s.supplierId, status: 'rejected', name: s.farmName })} disabled={saving} className="px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50">✕ Tolak</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => { setSelected(null); setSelectedUserDetails(null); }} title="Detail Supplier">
        {selected && (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-gray-700/50 p-5 rounded-2xl border border-slate-100 dark:border-gray-600">
              <p className="text-xs font-black text-green-600 dark:text-green-400 uppercase tracking-widest mb-3">Informasi Farm</p>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight text-[11px]">Nama Farm</span>
                <span className="text-slate-900 dark:text-white font-black">{selected.farmName}</span>
                <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight text-[11px]">Lokasi</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{selected.farmLocation}</span>
                <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight text-[11px]">Status</span>
                <span><StatusBadge status={selected.verificationStatus} /></span>
                <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight text-[11px]">Terdaftar</span>
                <span className="text-slate-500 dark:text-slate-400 font-mono text-sm">{new Date(selected.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-2xl border border-green-100 dark:border-green-800">
              <p className="text-xs font-black text-green-700 dark:text-green-400 uppercase tracking-widest mb-3">Data Petani / Pemilik</p>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-green-600/60 dark:text-green-500/60 font-bold uppercase tracking-tight text-[11px]">Nama Lengkap</span>
                <span className="text-slate-900 dark:text-white font-black">{selectedUserDetails?.name || selected.user?.name || '—'}</span>
                <span className="text-green-600/60 dark:text-green-500/60 font-bold uppercase tracking-tight text-[11px]">Email</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono text-sm">{selectedUserDetails?.email || selected.user?.email || '—'}</span>
                <span className="text-green-600/60 dark:text-green-500/60 font-bold uppercase tracking-tight text-[11px]">Telepon</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono text-sm">{selectedUserDetails?.phone || selected.user?.phone || '—'}</span>
                {selectedUserDetails && (
                  <>
                    <span className="text-green-600/60 dark:text-green-500/60 font-bold uppercase tracking-tight text-[11px]">Kota</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{selectedUserDetails.city || '—'}</span>
                    <span className="text-green-600/60 dark:text-green-500/60 font-bold uppercase tracking-tight text-[11px]">Provinsi</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{selectedUserDetails.province || '—'}</span>
                  </>
                )}
              </div>
              {loadingUser && <p className="text-xs text-green-600 dark:text-green-400 mt-3 animate-pulse font-bold">Memuat detail profil...</p>}
            </div>
            {selected.verificationStatus === 'pending' && (
              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-4">
                <button onClick={() => setReviewConfirm({ id: selected.supplierId, status: 'rejected', name: selected.farmName })} disabled={saving} className="flex-1 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-black text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-95 disabled:opacity-50">✕ Tolak</button>
                <button onClick={() => setReviewConfirm({ id: selected.supplierId, status: 'verified', name: selected.farmName })} disabled={saving} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-black text-sm hover:bg-green-700 shadow-lg shadow-green-100 dark:shadow-green-900/20 transition-all active:scale-95 disabled:opacity-50">✓ Setujui</button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Review Confirm Dialog */}
      {reviewConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin ${reviewConfirm.status === 'verified' ? 'menyetujui' : 'menolak'} supplier "${reviewConfirm.name}"?`}
          onConfirm={review}
          onCancel={() => setReviewConfirm(null)}
        />
      )}
    </>
  );
}
