'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { certificationApi, downloadCertificate } from '@/lib/api/certification';

export default function CertificateDocument({ productId, supplierId, documentName = 'sertifikat-benih' }: { productId: string; supplierId?: string; documentName?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const objectUrl = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => {
    request.current?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  const view = async () => {
    setBusy(true); setError('');
    const controller = new AbortController(); request.current = controller;
    try {
      const blob = await certificationApi.document(productId, supplierId, controller.signal);
      if (controller.signal.aborted) return;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      const url = URL.createObjectURL(blob); objectUrl.current = url;
      setPreview({ url, type: blob.type });
      dialog.current?.showModal();
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Gagal membuka dokumen.');
    } finally { if (!controller.signal.aborted) setBusy(false); }
  };
  const close = () => {
    dialog.current?.close(); setPreview(null);
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };

  return <div>
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={busy} onClick={() => void view()} className="rounded-xl border border-green-200 dark:border-green-800 px-4 py-2 text-sm font-bold text-green-700 dark:text-green-300 disabled:opacity-50">{busy ? 'Memuat dokumen...' : 'Lihat Dokumen'}</button>
      <button type="button" disabled={busy} onClick={async () => {
        setBusy(true); setError('');
        try { await downloadCertificate(productId, documentName, supplierId); }
        catch (err) { setError(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.'); }
        finally { setBusy(false); }
      }} className="rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-200 disabled:opacity-50">Unduh Dokumen</button>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }} aria-label="Pratinjau sertifikat benih" className="m-auto w-[min(95vw,960px)] max-h-[90dvh] rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-0 text-gray-900 dark:text-white shadow-2xl backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-700 p-4">
        <h4 className="font-bold break-all">{documentName}</h4><button type="button" onClick={close} className="rounded-lg border border-gray-200 dark:border-gray-600 px-3 py-2 text-sm font-bold">Tutup Pratinjau</button>
      </div>
      {preview && (preview.type === 'application/pdf'
        ? <iframe src={preview.url} title="Dokumen sertifikat PDF" className="h-[65dvh] w-full" />
        : <div className="p-4"><Image src={preview.url} alt="Dokumen sertifikat benih" width={1200} height={900} unoptimized className="max-h-[65dvh] w-full object-contain" /></div>)}
      <p className="p-4 text-xs text-gray-500 dark:text-gray-400">Jika PDF tidak dapat ditampilkan di perangkat Anda, gunakan tombol Unduh Dokumen.</p>
    </dialog>
  </div>;
}
