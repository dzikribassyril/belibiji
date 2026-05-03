'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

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
  const [filtered, setFiltered]   = useState<Supplier[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [users, setUsers]         = useState<any[]>([]);
  const [selected, setSelected]   = useState<Supplier | null>(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [toast, setToast]         = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = () => {
    setLoading(true);
    // Fetch both suppliers and users to cross-reference data
    Promise.all([
      fetch(`${API}/api/v1/supply/admin/suppliers`, { headers: authH() }).then(r => r.json()),
      fetch(`${API}/api/v1/user/admin`, { headers: authH() }).then(r => r.json())
    ]).then(([supData, userData]) => {
      const supArr = supData.data ?? [];
      const userArr = userData.data ?? [];
      
      setUsers(userArr);
      setSuppliers(supArr);
      setFiltered(supArr.filter((s: any) => s.verificationStatus === 'pending'));
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  };
  useEffect(load, []);

  // Helper to get user info for a specific supplier
  const getU = (s: any) => users.find(u => u.userId === s.userId);

  // Fetch full user details when a supplier is selected (legacy placeholder, now using local users state)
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

  const review = async (supplierId: string, status: 'verified' | 'rejected') => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/supply/admin/suppliers/${supplierId}/verify`, {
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
    } finally { setSaving(false); }
  };

  const counts = {
    pending:  suppliers.filter(s => s.verificationStatus === 'pending').length,
    verified: suppliers.filter(s => s.verificationStatus === 'verified').length,
    rejected: suppliers.filter(s => s.verificationStatus === 'rejected').length,
  };

  const pills = [
    { label: 'Pending', count: counts.pending, val: 'pending', cls: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { label: 'Terverifikasi', count: counts.verified, val: 'verified', cls: 'bg-green-100 text-green-700 border-green-300' },
    { label: 'Ditolak', count: counts.rejected, val: 'rejected', cls: 'bg-red-100 text-red-600 border-red-300' },
  ];

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">Kelola pengajuan dan verifikasi supplier produk benih.</p>

      {toast && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold border ${toast.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
          {toast.msg}
        </div>
      )}

      {/* Status pills */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {pills.map(p => (
          <button
            key={p.val}
            onClick={() => setStatusFilter(statusFilter === p.val ? '' : p.val)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${statusFilter === p.val ? p.cls : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >
            {p.label} <span className="font-black">{p.count}</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">🌾 Daftar Supplier</h2>
          <span className="text-xs text-gray-400">{filtered.length} supplier</span>
        </div>
        <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 flex-wrap">
          <input 
            className="flex-1 min-w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400" 
            placeholder="Cari nama farm, lokasi..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
          <select 
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 cursor-pointer" 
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
          <div className="py-16 text-center"><div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" /><p className="text-gray-400 text-xs">Memuat supplier...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['#', 'Nama Farm', 'Petani', 'Lokasi', 'Status', 'Didaftarkan', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-16 text-center text-gray-400"><div className="text-3xl mb-2">🌾</div>Tidak ada supplier ditemukan.</td></tr>
                ) : filtered.map((s, i) => {
                  const u = getU(s);
                  return (
                    <tr key={s.supplierId} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-xs text-slate-900">{s.farmName}</div>
                        <div className="font-mono text-[11px] text-slate-500 flex items-center gap-1">📍 {s.farmLocation}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-xs text-slate-800">{u?.name || s.user?.name || '—'}</div>
                        <div className="font-mono text-[11px] text-slate-500">{u?.email || s.user?.email || '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.farmLocation}</td>
                      <td className="px-4 py-3"><StatusBadge status={s.verificationStatus} /></td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">{new Date(s.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <button onClick={() => setSelected(s)} className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">Detail</button>
                          {s.verificationStatus === 'pending' && (
                            <>
                              <button onClick={() => review(s.supplierId, 'verified')} disabled={saving} className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-bold hover:bg-green-200 transition-colors disabled:opacity-50">✓ Setujui</button>
                              <button onClick={() => review(s.supplierId, 'rejected')} disabled={saving} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-600 text-xs font-bold hover:bg-red-200 transition-colors disabled:opacity-50">✕ Tolak</button>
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
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2">Informasi Farm</p>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-slate-400 font-bold text-xs uppercase tracking-tight">Nama Farm</span>
                <span className="text-slate-900 font-bold">{selected.farmName}</span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-tight">Lokasi</span>
                <span className="text-slate-700">{selected.farmLocation}</span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-tight">Status</span>
                <span><StatusBadge status={selected.verificationStatus} /></span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-tight">Terdaftar</span>
                <span className="text-slate-500 font-mono text-xs">{new Date(selected.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
              <p className="text-[10px] font-black text-green-700 uppercase tracking-widest mb-2">Data Petani / Pemilik</p>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-green-600/60 font-bold text-xs uppercase tracking-tight">Nama Lengkap</span>
                <span className="text-slate-900 font-bold">{selectedUserDetails?.name || selected.user?.name || '—'}</span>
                <span className="text-green-600/60 font-bold text-xs uppercase tracking-tight">Email</span>
                <span className="text-slate-700 font-mono text-xs">{selectedUserDetails?.email || selected.user?.email || '—'}</span>
                <span className="text-green-600/60 font-bold text-xs uppercase tracking-tight">Telepon</span>
                <span className="text-slate-700 font-mono text-xs">{selectedUserDetails?.phone || selected.user?.phone || '—'}</span>
                {selectedUserDetails && (
                  <>
                    <span className="text-green-600/60 font-bold text-xs uppercase tracking-tight">Kota</span>
                    <span className="text-slate-700">{selectedUserDetails.city || '—'}</span>
                    <span className="text-green-600/60 font-bold text-xs uppercase tracking-tight">Provinsi</span>
                    <span className="text-slate-700">{selectedUserDetails.province || '—'}</span>
                  </>
                )}
              </div>
              {loadingUser && <p className="text-[10px] text-green-600 mt-2 animate-pulse">Memuat detail profil...</p>}
            </div>
            {selected.verificationStatus === 'pending' && (
              <div className="flex gap-2 pt-4 border-t border-gray-100 mt-4">
                <button onClick={() => review(selected.supplierId, 'rejected')} disabled={saving} className="flex-1 py-2 rounded-xl bg-red-100 text-red-600 font-bold text-sm hover:bg-red-200 transition-colors disabled:opacity-50">✕ Tolak</button>
                <button onClick={() => review(selected.supplierId, 'verified')} disabled={saving} className="flex-1 py-2 rounded-xl bg-green-500 text-white font-bold text-sm hover:bg-green-600 transition-colors disabled:opacity-50">✓ Setujui</button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
