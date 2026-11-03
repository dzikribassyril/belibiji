'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { certificationApi, type CertificationProductSummary } from '@/lib/api/certification';
import { certificationLabels, formatCertificateDate, type CertificationStatus } from '@/lib/certification';
import CertificationBadge from '@/app/components/CertificationBadge';
import SeedClassBadge from '@/app/components/SeedClassBadge';
import Modal from '../components/Modal';
import CertificationReview from '../products/[productId]/CertificationReview';

export default function AdminCertificationsPage() {
  const [products, setProducts] = useState<CertificationProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CertificationStatus | ''>('pending');
  const [selected, setSelected] = useState<CertificationProductSummary | null>(null);
  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const { data } = await certificationApi.listAdminProducts(signal);
      if (!signal?.aborted) { setProducts(data.filter((product) => product.certification)); setError(''); }
    } catch (err) { if (!signal?.aborted) setError(err instanceof Error ? err.message : 'Gagal memuat daftar sertifikasi.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, []);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const filtered = useMemo(() => products.filter((product) => {
    const matchesStatus = !status || product.certification?.status === status;
    const text = `${product.productName} ${product.supplier?.farmName ?? ''} ${product.certification?.number ?? ''}`.toLowerCase();
    return matchesStatus && text.includes(search.trim().toLowerCase());
  }), [products, search, status]);
  const count = (filter: string) => products.filter((product) => !filter || product.certification?.status === filter).length;

  return <>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="text-2xl font-black text-green-900 dark:text-green-300">Tinjauan Sertifikasi Benih</h2><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Periksa dokumen supplier, setujui sertifikasi, atau kirim catatan revisi.</p></div>
      <Link href="/admin/products" className="rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-200">Kelola Produk</Link>
    </div>
    <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 dark:border-gray-700 p-5">
        <div role="group" aria-label="Filter status sertifikasi" className="flex flex-wrap gap-2 mb-5">
          {(['', 'pending', 'reviewed', 'needs_revision'] as const).map((value) => <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${status === value ? 'border-green-600 bg-green-600 text-white' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700'}`}>
            {value ? certificationLabels[value] : 'Semua'} <span className="ml-1 opacity-80">({count(value)})</span>
          </button>)}
        </div>
        <div className="flex flex-wrap items-end gap-3"><label className="flex-1 min-w-48 text-xs font-bold text-gray-500 dark:text-gray-400">Cari produk, supplier, atau nomor sertifikat<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Contoh: Cabai atau nomor sertifikat" className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-3 text-sm text-gray-900 dark:text-white" /></label>
          <button type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading} className="rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm font-bold text-green-700 dark:text-green-300 disabled:opacity-50">Muat Ulang Daftar</button>
        </div>
      </div>
      {error && <p role="alert" className="m-5 rounded-xl bg-rose-50 dark:bg-rose-900/20 p-4 text-sm text-rose-800 dark:text-rose-200">{error}</p>}
      {loading ? <p className="p-10 text-center text-gray-500">Memuat sertifikasi...</p> : !filtered.length ? <p className="p-10 text-center text-gray-500 dark:text-gray-400">Tidak ada sertifikasi yang sesuai filter.</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-sm text-left">
          <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 dark:text-gray-400"><tr>{['Produk / Supplier', 'Nomor Sertifikat', 'Kelas Benih', 'Status', 'Pengajuan Produk', 'Tindakan'].map((title) => <th key={title} className="px-5 py-4 font-bold">{title}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">{filtered.map((product) => <tr key={product.productId} className="text-gray-700 dark:text-gray-200 hover:bg-green-50/40 dark:hover:bg-gray-700/30">
            <td className="px-5 py-5"><p className="font-bold text-gray-900 dark:text-white">{product.productName}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{product.supplier?.farmName || 'Supplier tidak tersedia'}</p></td>
            <td className="px-5 py-5 break-all max-w-48">{product.certification?.number}</td>
            <td className="px-5 py-5"><SeedClassBadge seedClass={product.certification?.seedClass} /></td>
            <td className="px-5 py-5"><CertificationBadge certification={product.certification} /></td>
            <td className="px-5 py-5 whitespace-nowrap">{formatCertificateDate(product.createdAt)}</td>
            <td className="px-5 py-5"><button type="button" onClick={() => setSelected(product)} className="rounded-xl bg-green-50 dark:bg-green-900/30 px-4 py-2 font-bold text-green-700 dark:text-green-300">Tinjau Sertifikasi</button></td>
          </tr>)}</tbody>
        </table>
      </div>}
    </div>
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Tinjauan: ${selected?.productName ?? ''}`} maxWidth="max-w-4xl">
      {selected && <>
        <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Supplier: {selected.supplier?.farmName ?? 'Tidak tersedia'}</p>
        <CertificationReview key={selected.productId} productId={selected.productId} onReviewed={() => void load()} />
        <Link href={`/admin/products/${selected.productId}`} className="font-bold text-sm text-green-700 dark:text-green-300 underline">Buka detail produk dan ulasan</Link>
      </>}
    </Modal>
  </>;
}
