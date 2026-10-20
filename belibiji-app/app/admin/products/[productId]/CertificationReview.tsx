'use client';

import { useCallback, useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import { downloadCertificate, type ProductCertification } from '@/lib/certification';
import CertificationDetails from '@/app/components/CertificationDetails';

const API = process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000';

export default function CertificationReview({ productId, onReviewed }: { productId: string; onReviewed: () => void }) {
  const [certificate, setCertificate] = useState<ProductCertification | null>(null);
  const [status, setStatus] = useState('reviewed');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/v1/product/${productId}/certification`, { headers: { Authorization: `Bearer ${getToken()}` }, cache: 'no-store' });
      if (!res.ok) throw new Error((await res.json()).message || 'Gagal memuat dokumen.');
      const data = (await res.json()).data as ProductCertification | null;
      setCertificate(data); setNotes(data?.reviewNotes ?? ''); setStatus(data?.status === 'needs_revision' ? 'needs_revision' : 'reviewed');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal memuat dokumen.'); }
    finally { setLoading(false); }
  }, [productId]);
  useEffect(() => { void load(); }, [load]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!certificate) return;
    setSaving(true); setMessage('');
    try {
      const res = await fetch(`${API}/api/v1/product/${productId}/certification/review`, { method: 'PATCH', headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reviewNotes: notes, revision: certificate.revision }) });
      if (!res.ok) throw new Error((await res.json()).message || 'Gagal menyimpan pemeriksaan.');
      setCertificate((await res.json()).data);
      setMessage('Pemeriksaan dokumen tersimpan. Status penjualan produk dikelola di daftar produk.');
      onReviewed();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal menyimpan.'); }
    finally { setSaving(false); }
  };

  return <section className="mb-8 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
    <div className="flex flex-wrap justify-between items-center gap-3"><h3 className="text-lg font-black text-green-900 dark:text-green-300">Pemeriksaan Dokumen Sertifikat</h3><button type="button" onClick={() => void load()} disabled={saving || loading} className="text-sm font-bold text-green-700 dark:text-green-300">Muat ulang dokumen</button></div>
    {message && <p role="status" className="mt-4 rounded-xl bg-blue-50 dark:bg-gray-700 p-4 text-sm text-blue-900 dark:text-gray-100">{message}</p>}
    {loading ? <p className="py-6 text-sm text-gray-500">Memuat dokumen...</p> : <>
      <CertificationDetails certification={certificate} />
      {certificate && <form onSubmit={save}>
        <button type="button" className="mb-5 rounded-xl border border-green-200 px-4 py-2 font-bold text-sm text-green-700 dark:text-green-300" onClick={async () => { try { await downloadCertificate(`${API}/api/v1/product/${productId}/certification/document`, getToken(), certificate.documentName || 'sertifikat'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal mengunduh.'); } }}>Unduh dokumen: {certificate.documentName}</button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Hasil pemeriksaan<select disabled={saving} value={status} onChange={(event) => setStatus(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 bg-white dark:bg-gray-700"><option value="reviewed">Dokumen diperiksa</option><option value="needs_revision">Perlu perbaikan</option></select></label>
          <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Catatan untuk supplier {status === 'needs_revision' ? '*' : '(opsional)'}<textarea disabled={saving} value={notes} onChange={(event) => setNotes(event.target.value)} required={status === 'needs_revision'} maxLength={2000} rows={3} className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 bg-white dark:bg-gray-700" placeholder="Contoh: Nomor pada formulir belum sesuai dokumen." /></label>
        </div>
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Tinjau kecocokan nomor, penerbit, produk/lot, tanggal, dan keterbacaan berkas. Status ini hanya mencatat pemeriksaan dokumen oleh admin.</p>
        <button disabled={saving || loading} className="mt-5 rounded-xl bg-green-600 px-5 py-3 font-bold text-white disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan Pemeriksaan'}</button>
      </form>}
    </>}
  </section>;
}
