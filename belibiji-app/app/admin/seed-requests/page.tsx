'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Variety {
  varietyId: string;
  name: string;
  plantType: string;
  conservationStatus?: string;
  originRegion?: string;
  createdAt: string;
}

interface Product {
  varietyId: string;
}

interface Campaign {
  varietyId: string;
}

export default function SeedRequestsPage() {
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [filtered, setFiltered]   = useState<Variety[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');

  useEffect(() => {
    const authH = { Authorization: `Bearer ${getToken()}` };

    Promise.all([
      fetch(`${API}/api/v1/supply/seed-varieties`, { headers: authH }).then(r => r.json()),
      fetch(`${API}/api/v1/product`, { headers: authH }).then(r => r.json()),
      fetch(`${API}/api/v1/campaign/conservations`, { headers: authH }).then(r => r.json())
    ]).then(([vData, pData, cData]) => {
      const vList: Variety[] = vData.data ?? [];
      const pList: Product[] = pData.data ?? [];
      const cList: Campaign[] = cData.data ?? [];

      // Variety IDs that are already used
      const usedIds = new Set([
        ...pList.map(p => p.varietyId),
        ...cList.map(c => c.varietyId)
      ]);

      // Filter varieties that are NOT used
      const unused = vList.filter(v => !usedIds.has(v.varietyId));
      
      setVarieties(unused);
      setFiltered(unused);
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (search) {
      const q = search.toLowerCase();
      setFiltered(varieties.filter(v => 
        v.name.toLowerCase().includes(q) || 
        v.plantType.toLowerCase().includes(q) ||
        (v.originRegion ?? '').toLowerCase().includes(q)
      ));
    } else {
      setFiltered(varieties);
    }
  }, [search, varieties]);

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">
        Daftar varietas benih yang sudah terdaftar di sistem namun belum memiliki produk marketplace atau campaign konservasi.
      </p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">📝 Permintaan Benih (Unused Varieties)</h2>
          <span className="text-xs text-gray-400 font-bold bg-gray-100 px-2 py-1 rounded-lg">{filtered.length} Varietas</span>
        </div>

        <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 flex-wrap">
          <input 
            className="flex-1 min-w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400" 
            placeholder="Cari nama benih, jenis, atau asal..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" />
            <p className="text-gray-400 text-xs">Menganalisa data benih...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Nama Benih</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Jenis Tanaman</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Asal Wilayah</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Status Konservasi</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Saran Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-gray-400">
                      <div className="text-3xl mb-2">✅</div>
                      Semua varietas benih sudah memiliki produk atau campaign.
                    </td>
                  </tr>
                ) : filtered.map((v, i) => (
                  <tr key={v.varietyId} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3 font-bold text-xs text-slate-900">{v.name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">{v.plantType}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{v.originRegion || '—'}</td>
                    <td className="px-4 py-3">
                      {v.conservationStatus ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-600 text-[10px] font-bold">{v.conservationStatus}</span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-[10px] font-bold hover:bg-green-200 transition-colors">＋ Buat Produk</button>
                        <button className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 text-[10px] font-bold hover:bg-amber-200 transition-colors">📣 Buat Campaign</button>
                      </div>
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
