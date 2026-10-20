'use client';

import { useCallback, useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import { downloadCertificate, type ProductCertification } from '@/lib/certification';
import CertificationFields from '@/app/components/CertificationFields';
import CertificationBadge from '@/app/components/CertificationBadge';

interface SupplierProduct { productId: string; productName: string; status: string; certification: ProductCertification | null; }
const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function SupplierCertificationList({ supplierId, refreshKey }: { supplierId: string; refreshKey: number }) {
  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/v1/supply/suppliers/${supplierId}/products`, { headers: { Authorization: `Bearer ${getToken()}` }, cache: 'no-store' });
      if (!res.ok) throw new Error((await res.json()).message || 'Gagal memuat pengajuan.');
      setProducts((await res.json()).data ?? []);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal memuat pengajuan.'); }
    finally { setLoading(false); }
  }, [supplierId]);
  useEffect(() => { void load(); }, [load, refreshKey]);

  const save = async (event: React.FormEvent<HTMLFormElement>, productId: string) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('certificateFile');
    if (file instanceof File && !file.size) data.delete('certificateFile');
    setSaving(true); setMessage('');
    try {
      const res = await fetch(`${API}/api/v1/supply/suppliers/${supplierId}/products/${productId}`, { method: 'PATCH', headers: { Authorization: `Bearer ${getToken()}` }, body: data });
      if (!res.ok) throw new Error((await res.json()).message || 'Gagal memperbarui sertifikat.');
      setEditing(null); setMessage('Perubahan tersimpan. Dokumen yang dikirim akan diperiksa kembali oleh admin.');
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal menyimpan.'); }
    finally { setSaving(false); }
  };

  return <section className="mt-10 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 md:p-10 shadow-sm">
    <h2 className="text-2xl font-black text-green-900 dark:text-green-300 mb-3">Pengajuan Produk Saya</h2>
    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Lihat hasil pemeriksaan atau perbaiki informasi sertifikat produk Anda.</p>
    {message && <p role="status" className="mb-5 rounded-xl bg-green-50 dark:bg-gray-700 p-4 text-sm text-green-900 dark:text-gray-100">{message}</p>}
    {loading ? <p className="text-gray-500">Memuat pengajuan...</p> : !products.length ? <p className="text-gray-500">Belum ada pengajuan produk.</p> : products.map((product) => <article key={product.productId} className="border-t border-gray-100 dark:border-gray-700 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold text-gray-900 dark:text-white">{product.productName}</h3><p className="text-xs text-gray-500 mt-1">Status produk: {product.status.replaceAll('_', ' ')}</p></div><CertificationBadge certification={product.certification} /></div>
      {product.certification?.reviewNotes && <p className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-900 dark:text-amber-200 whitespace-pre-wrap">Catatan admin: {product.certification.reviewNotes}</p>}
      <div className="flex flex-wrap gap-3 mt-4">
        <button type="button" disabled={saving} onClick={() => setEditing(editing === product.productId ? null : product.productId)} className="rounded-xl border border-green-200 px-4 py-2 text-sm font-bold text-green-700 dark:text-green-300">{editing === product.productId ? 'Tutup' : 'Ubah Informasi Sertifikat'}</button>
        {product.certification?.documentName && <button type="button" onClick={async () => { try { await downloadCertificate(`${API}/api/v1/supply/suppliers/${supplierId}/products/${product.productId}/certification/document`, getToken(), product.certification!.documentName!); } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal mengunduh.'); } }} className="text-sm font-bold text-gray-600 dark:text-gray-300">Unduh dokumen</button>}
      </div>
      {editing === product.productId && <form onSubmit={(event) => save(event, product.productId)}>
        <CertificationFields key={`${product.productId}-${product.certification?.revision ?? 0}`} certification={product.certification} disabled={saving} />
        <p className="text-sm text-amber-700 dark:text-amber-300 mt-4">Perubahan sertifikasi pada produk yang sudah tayang akan mengembalikan produk ke tahap pengajuan.</p>
        <button disabled={saving} className="mt-5 rounded-xl bg-green-600 px-5 py-3 font-bold text-white disabled:opacity-50">{saving ? 'Menyimpan...' : 'Kirim Perubahan Sertifikat'}</button>
      </form>}
    </article>)}
  </section>;
}
