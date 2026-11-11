'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { certificationApi, CertificationApiError } from '@/lib/api/certification';
import { certificateExpired, type PrivateProductCertification } from '@/lib/certification';
import CertificationDetails from '@/app/components/CertificationDetails';
import CertificateDocument from '@/app/components/CertificateDocument';

export default function CertificationReview({ productId }: { productId: string }) {
  const router = useRouter();
  const [certificate, setCertificate] = useState<PrivateProductCertification | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingDecision, setSavingDecision] = useState<'reviewed' | 'needs_revision' | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);
  const notesInput = useRef<HTMLTextAreaElement>(null);
  const successDialog = useRef<HTMLDialogElement>(null);
  const busy = Boolean(savingDecision || successMessage);
  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const { data } = await certificationApi.getCertificate(productId, signal);
      if (!signal?.aborted) { setCertificate(data); setNotes(data?.reviewNotes ?? ''); setStale(false); setError(''); }
    } catch (err) { if (!signal?.aborted) { setError(err instanceof Error ? err.message : 'Gagal memuat dokumen.'); setStale(true); } }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [productId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  useEffect(() => {
    const dialog = successDialog.current;
    if (successMessage && dialog && !dialog.open) dialog.showModal();
  }, [successMessage]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!certificate || busy || loading || stale) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status = submitter?.value;
    if (status !== 'reviewed' && status !== 'needs_revision') return;
    if (status === 'needs_revision' && !notes.trim()) { setError('Catatan revisi wajib diisi sebelum meminta perbaikan.'); notesInput.current?.focus(); return; }
    if (!Number.isInteger(certificate.revision) || certificate.revision < 1) { setError('Versi dokumen tidak tersedia. Muat ulang dokumen.'); setStale(true); return; }
    setSavingDecision(status); setError('');
    try {
      const { data } = await certificationApi.review(productId, status, notes.trim(), certificate.revision);
      setCertificate(data); setNotes(data.reviewNotes ?? '');
      setSuccessMessage(status === 'reviewed' ? 'Sertifikasi berhasil disetujui.' : 'Permintaan revisi berhasil dikirim kepada supplier.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Gagal menyimpan.'); if (err instanceof CertificationApiError && err.status === 409) setStale(true); }
    finally { setSavingDecision(null); }
  };

  return <section className="mb-8 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
    <div className="flex flex-wrap justify-between items-center gap-3"><h3 className="text-lg font-black text-green-900 dark:text-green-300">Pemeriksaan Dokumen Sertifikat</h3><button type="button" onClick={() => { setLoading(true); void load(); }} disabled={busy || loading} className="text-sm font-bold text-green-700 dark:text-green-300">Muat ulang dokumen</button></div>
    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 p-4 text-sm text-rose-800 dark:text-rose-200">{error}{stale && ' Muat ulang dokumen untuk meninjau versi terbaru.'}</p>}
    {loading ? <p className="py-6 text-sm text-gray-500">Memuat dokumen...</p> : <>
      <CertificationDetails certification={certificate} />
      {certificate && <>
        <CertificateDocument key={certificate.revision} productId={productId} documentName={certificate.documentName} />
        <form onSubmit={save} className="mt-5">
          <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Catatan untuk supplier<textarea ref={notesInput} disabled={busy || stale} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={2000} rows={3} className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 bg-white dark:bg-gray-700" placeholder="Wajib diisi jika meminta revisi. Jelaskan data atau dokumen yang perlu diperbaiki." /></label>
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Tinjau kecocokan nomor, penerbit, produk/lot, tanggal, dan keterbacaan berkas. Status ini hanya mencatat pemeriksaan dokumen oleh admin.</p>
        {certificateExpired(certificate) && <p className="mt-3 text-sm text-rose-700 dark:text-rose-300">Masa berlaku telah berakhir. Minta supplier memperbarui dokumen sebelum menyetujui.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button name="decision" value="reviewed" disabled={busy || loading || stale || certificateExpired(certificate)} className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white disabled:opacity-50">{savingDecision === 'reviewed' ? 'Menyimpan...' : 'Setujui Sertifikasi'}</button>
          <button name="decision" value="needs_revision" disabled={busy || loading || stale} className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 font-bold text-rose-700 dark:bg-rose-900/20 dark:text-rose-200 disabled:opacity-50">{savingDecision === 'needs_revision' ? 'Menyimpan...' : 'Minta Revisi'}</button>
        </div>
      </form></>}
    </>}
    {successMessage && <dialog
      ref={successDialog}
      onClose={() => router.replace('/admin/products')}
      onKeyDown={(event) => { if (event.key === 'Escape') event.stopPropagation(); }}
      aria-labelledby="certification-success-title"
      aria-describedby="certification-success-message"
      className="m-auto w-[min(90vw,24rem)] rounded-2xl border border-gray-100 bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
    >
      <h3 id="certification-success-title" className="text-lg font-black text-green-900 dark:text-green-300">Keputusan berhasil disimpan</h3>
      <p id="certification-success-message" className="mt-3 text-sm">{successMessage}</p>
      <form method="dialog" className="mt-6 flex justify-end">
        <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2.5 font-bold text-white">OK</button>
      </form>
    </dialog>}
  </section>;
}
