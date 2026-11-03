'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { certificationApi, CertificationApiError } from '@/lib/api/certification';
import { certificateExpired, type PrivateProductCertification } from '@/lib/certification';
import CertificationDetails from '@/app/components/CertificationDetails';
import CertificateDocument from '@/app/components/CertificateDocument';

export default function CertificationReview({ productId, onReviewed }: { productId: string; onReviewed: () => void }) {
  const [certificate, setCertificate] = useState<PrivateProductCertification | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);
  const notesInput = useRef<HTMLTextAreaElement>(null);
  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const { data } = await certificationApi.getCertificate(productId, signal);
      if (!signal?.aborted) { setCertificate(data); setNotes(data?.reviewNotes ?? ''); setStale(false); setError(''); setMessage(''); }
    } catch (err) { if (!signal?.aborted) { setError(err instanceof Error ? err.message : 'Gagal memuat dokumen.'); setStale(true); } }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [productId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!certificate) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status = submitter?.value;
    if (status !== 'reviewed' && status !== 'needs_revision') return;
    if (status === 'needs_revision' && !notes.trim()) { setError('Catatan revisi wajib diisi sebelum meminta perbaikan.'); notesInput.current?.focus(); return; }
    if (!Number.isInteger(certificate.revision) || certificate.revision < 1) { setError('Versi dokumen tidak tersedia. Muat ulang dokumen.'); setStale(true); return; }
    setSaving(true); setMessage(''); setError('');
    try {
      const { data } = await certificationApi.review(productId, status, notes.trim(), certificate.revision);
      setCertificate(data); setNotes(data.reviewNotes ?? '');
      setMessage(status === 'reviewed' ? 'Sertifikasi terverifikasi BeliBiji. Penayangan produk diatur pada menu Produk.' : 'Permintaan revisi telah dikirim kepada supplier.');
      onReviewed();
    } catch (err) { setError(err instanceof Error ? err.message : 'Gagal menyimpan.'); if (err instanceof CertificationApiError && err.status === 409) setStale(true); }
    finally { setSaving(false); }
  };

  return <section className="mb-8 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
    <div className="flex flex-wrap justify-between items-center gap-3"><h3 className="text-lg font-black text-green-900 dark:text-green-300">Pemeriksaan Dokumen Sertifikat</h3><button type="button" onClick={() => { setLoading(true); void load(); }} disabled={saving || loading} className="text-sm font-bold text-green-700 dark:text-green-300">Muat ulang dokumen</button></div>
    {message && <p role="status" className="mt-4 rounded-xl bg-blue-50 dark:bg-gray-700 p-4 text-sm text-blue-900 dark:text-gray-100">{message}</p>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 p-4 text-sm text-rose-800 dark:text-rose-200">{error}{stale && ' Muat ulang dokumen untuk meninjau versi terbaru.'}</p>}
    {loading ? <p className="py-6 text-sm text-gray-500">Memuat dokumen...</p> : <>
      <CertificationDetails certification={certificate} />
      {certificate && <>
        <CertificateDocument key={certificate.revision} productId={productId} documentName={certificate.documentName} />
        <form onSubmit={save} className="mt-5">
          <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Catatan untuk supplier<textarea ref={notesInput} disabled={saving || stale} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={2000} rows={3} className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 bg-white dark:bg-gray-700" placeholder="Wajib diisi jika meminta revisi. Jelaskan data atau dokumen yang perlu diperbaiki." /></label>
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Tinjau kecocokan nomor, penerbit, produk/lot, tanggal, dan keterbacaan berkas. Status ini hanya mencatat pemeriksaan dokumen oleh admin.</p>
        {certificateExpired(certificate) && <p className="mt-3 text-sm text-rose-700 dark:text-rose-300">Masa berlaku telah berakhir. Minta supplier memperbarui dokumen sebelum menyetujui.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button name="decision" value="reviewed" disabled={saving || loading || stale || certificateExpired(certificate)} className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white disabled:opacity-50">{saving ? 'Menyimpan...' : 'Setujui Sertifikasi'}</button>
          <button name="decision" value="needs_revision" disabled={saving || loading || stale} className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 font-bold text-rose-700 dark:bg-rose-900/20 dark:text-rose-200 disabled:opacity-50">Minta Revisi</button>
        </div>
      </form></>}
    </>}
  </section>;
}
