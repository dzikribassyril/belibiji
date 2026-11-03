'use client';

import { useCallback, useEffect, useState } from 'react';
import { certificationApi, type SupplierCertificationProduct } from '@/lib/api/certification';
import { certificateFormError } from '@/lib/certification';
import CertificationFields from '@/app/components/CertificationFields';
import CertificationBadge from '@/app/components/CertificationBadge';
import CertificateDocument from '@/app/components/CertificateDocument';

export default function SupplierCertificationList({ supplierId, refreshKey }: { supplierId: string; refreshKey: number }) {
  const [products, setProducts] = useState<SupplierCertificationProduct[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await certificationApi.listSupplierProducts(supplierId, signal);
      if (!signal?.aborted) { setProducts(result.data ?? []); setError(''); }
    } catch (err) { if (!signal?.aborted) setError(err instanceof Error ? err.message : 'Gagal memuat pengajuan.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [supplierId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load, refreshKey]);

  const save = async (event: React.FormEvent<HTMLFormElement>, productId: string) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const hasDocument = Boolean(products.find((product) => product.productId === productId)?.certification);
    const invalid = certificateFormError(data, hasDocument);
    if (invalid) { setError(invalid); return; }
    setSaving(true); setMessage(''); setError('');
    try {
      await certificationApi.updateCertificate(supplierId, productId, data);
      setEditing(null); setMessage('Perubahan tersimpan. Dokumen yang dikirim akan diperiksa kembali oleh admin.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Gagal menyimpan.'); }
    finally { setSaving(false); }
  };

  return <section className="mt-10 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 md:p-10 shadow-sm">
    <h2 className="text-2xl font-black text-green-900 dark:text-green-300 mb-3">Pengajuan Produk Saya</h2>
    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Lihat hasil pemeriksaan atau perbaiki informasi sertifikat produk Anda.</p>
    {message && <p role="status" className="mb-5 rounded-xl bg-green-50 dark:bg-gray-700 p-4 text-sm text-green-900 dark:text-gray-100">{message}</p>}
    {error && <div role="alert" className="mb-5 rounded-xl bg-rose-50 dark:bg-rose-900/20 p-4 text-sm text-rose-800 dark:text-rose-200">{error}<button type="button" onClick={() => void load()} className="ml-3 font-bold underline">Muat ulang</button></div>}
    {loading ? <p className="text-gray-500">Memuat pengajuan...</p> : !products.length ? <p className="text-gray-500">Belum ada pengajuan produk.</p> : products.map((product) => <article key={product.productId} className="border-t border-gray-100 dark:border-gray-700 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold text-gray-900 dark:text-white">{product.productName}</h3><p className="text-xs text-gray-500 mt-1">Status produk: {product.status.replaceAll('_', ' ')}</p></div><CertificationBadge certification={product.certification} showClass /></div>
      {product.certification && <p className="mt-3 break-words text-sm text-gray-500 dark:text-gray-400">{product.certification.number} · {product.certification.issuer}</p>}
      {product.certification?.status === 'needs_revision' && <div role="alert" className="mt-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-4 text-sm text-rose-900 dark:text-rose-200 whitespace-pre-wrap"><p className="font-bold mb-1">Perbaikan diperlukan</p>Catatan admin: {product.certification.reviewNotes || 'Silakan periksa kembali informasi dan berkas sertifikat.'}</div>}
      <div className="flex flex-wrap gap-3 mt-4">
        <button type="button" disabled={saving} onClick={() => setEditing(editing === product.productId ? null : product.productId)} className="rounded-xl border border-green-200 px-4 py-2 text-sm font-bold text-green-700 dark:text-green-300">{editing === product.productId ? 'Tutup Formulir' : product.certification?.status === 'needs_revision' ? 'Perbaiki Sertifikat' : 'Ubah Informasi Sertifikat'}</button>
        {product.certification && <CertificateDocument productId={product.productId} supplierId={supplierId} documentName={product.certification.documentName} />}
      </div>
      {editing === product.productId && <form onSubmit={(event) => save(event, product.productId)}>
        <CertificationFields key={`${product.productId}-${product.certification?.revision ?? 0}`} certification={product.certification} disabled={saving} />
        <p className="text-sm text-amber-700 dark:text-amber-300 mt-4">Perubahan sertifikasi pada produk yang sudah tayang akan mengembalikan produk ke tahap pengajuan.</p>
        <button disabled={saving} className="mt-5 rounded-xl bg-green-600 px-5 py-3 font-bold text-white disabled:opacity-50">{saving ? 'Menyimpan...' : 'Kirim Perubahan Sertifikat'}</button>
      </form>}
    </article>)}
  </section>;
}
