'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '@/app/components/ConfirmDialog';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface User {
  userId: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  city?: string;
  province?: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [delConfirm, setDelConfirm] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/user/admin`, { headers: authH() })
      .then(r => r.json())
      .then(d => { const arr = d.data ?? []; setUsers(arr); setFiltered(arr); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    let r = users;
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.city ?? '').toLowerCase().includes(q)
      );
    }
    if (roleFilter) r = r.filter(u => u.role === roleFilter);
    setFiltered(r);
  }, [search, roleFilter, users]);

  const handleDelete = async () => {
    if (!delConfirm) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/user/admin/${delConfirm.userId}`, {
        method: 'DELETE',
        headers: authH(),
      });
      if (!res.ok) throw new Error((await res.json()).message ?? 'Gagal menghapus.');
      showToast('success', `Pengguna "${delConfirm.name}" berhasil dihapus.`);
      setDelConfirm(null);
      load();
    } catch (e: unknown) {
      showToast('error', e instanceof Error ? e.message : 'Gagal menghapus pengguna.');
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    total: users.length,
    admin: users.filter(u => u.role === 'ADMIN').length,
    customer: users.filter(u => u.role === 'CUSTOMER').length,
    petani: users.filter(u => u.role === 'PETANI').length,
  };

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Daftar semua pengguna terdaftar di platform BeliBiji.</p>

      {toast && (
        <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>
          {toast.msg}
        </div>
      )}

      {/* Summary Pills */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { label: 'Total', count: counts.total, cls: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700', val: '' },
          { label: 'Admin', count: counts.admin, cls: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800', val: 'ADMIN' },
          { label: 'Customer', count: counts.customer, cls: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800', val: 'CUSTOMER' },
          { label: 'Petani', count: counts.petani, cls: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800', val: 'PETANI' },
        ].map(p => (
          <button
            key={p.val}
            onClick={() => setRoleFilter(roleFilter === p.val ? '' : p.val)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${roleFilter === p.val ? p.cls : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            {p.label} <span className="font-black ml-1">{p.count}</span>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Manajemen User</h2>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} dari {users.length} pengguna</span>
        </div>

        {/* Toolbar */}
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-44 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500"
            placeholder="Cari nama, email, atau kota..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
          >
            <option value="">Semua Role</option>
            <option value="ADMIN">Admin</option>
            <option value="CUSTOMER">Customer</option>
            <option value="PETANI">Petani</option>
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat pengguna...</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'Nama', 'Email', 'Role', 'Telepon', 'Kota', 'Provinsi', 'Bergabung', 'Aksi'].map(h => (
                    <th key={h} className="px-3 py-3 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">🔍</div>
                    <p className="text-lg font-bold">Tidak ada pengguna ditemukan.</p>
                  </td></tr>
                ) : filtered.map((u, i) => (
                  <tr key={u.userId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-3 py-3 text-slate-400 dark:text-slate-500 font-mono text-xs w-8">{i + 1}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${u.role === 'ADMIN' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' : u.role === 'PETANI' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-black text-sm text-slate-900 dark:text-white whitespace-nowrap">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 max-w-[180px]">
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 block truncate">{u.email}</span>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={u.role} /></td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{u.phone ?? '—'}</td>
                    <td className="px-3 py-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">{u.city ?? '—'}</td>
                    <td className="px-3 py-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">{u.province ?? '—'}</td>
                    <td className="px-3 py-3 font-mono text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => setDelConfirm(u)}
                        disabled={u.role === 'ADMIN'}
                        className="w-8 h-8 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all active:scale-90 disabled:opacity-20 disabled:cursor-not-allowed text-sm"
                        title={u.role === 'ADMIN' ? 'Tidak dapat menghapus Admin' : 'Hapus pengguna'}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {delConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin menghapus pengguna "${delConfirm.name}" (${delConfirm.email})? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleDelete}
          onCancel={() => setDelConfirm(null)}
        />
      )}
    </>
  );
}
