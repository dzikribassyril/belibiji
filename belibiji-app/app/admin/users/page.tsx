'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';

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
  const [users, setUsers]     = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    fetch(`${API}/api/v1/user/admin`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then(r => r.json())
      .then(d => { const arr = d.data ?? []; setUsers(arr); setFiltered(arr); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let r = users;
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.city ?? '').toLowerCase().includes(q));
    }
    if (roleFilter) r = r.filter(u => u.role === roleFilter);
    setFiltered(r);
  }, [search, roleFilter, users]);

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">Daftar semua pengguna terdaftar di platform BeliBiji.</p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">👥 Manajemen User</h2>
          <span className="text-xs text-gray-400">{filtered.length} dari {users.length} pengguna</span>
        </div>

        {/* Toolbar */}
        <div className="flex gap-2 px-5 py-3 bg-slate-100 border-b border-slate-200 flex-wrap">
          <input
            className="flex-1 min-w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 bg-white text-slate-900 placeholder-slate-400"
            placeholder="Cari nama, email, atau kota..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 bg-white text-slate-900 cursor-pointer"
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
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" />
            <p className="text-gray-400 text-xs">Memuat pengguna...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['#', 'Nama', 'Email', 'Role', 'Telepon', 'Kota', 'Provinsi', 'Bergabung'].map(h => (
                    <th key={h} className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-16 text-center text-gray-400">
                    <div className="text-3xl mb-2">🔍</div>Tidak ada pengguna ditemukan.
                  </td></tr>
                ) : filtered.map((u, i) => (
                  <tr key={u.userId} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-xs text-slate-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{u.email}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.role} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.phone ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{u.city ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{u.province ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
