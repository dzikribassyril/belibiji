'use client';

import { useId, useRef, useState } from 'react';
import { certificateFileError, seedClasses, type PrivateProductCertification, type SeedClass } from '@/lib/certification';

export default function CertificationFields({ certification, disabled = false }: { certification?: PrivateProductCertification | null; disabled?: boolean }) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [hasCertificate, setHasCertificate] = useState(Boolean(certification));
  const [seedClass, setSeedClass] = useState<SeedClass | ''>(certification?.seedClass ?? '');
  const [issuedAt, setIssuedAt] = useState(certification?.issuedAt?.slice(0, 10) ?? '');
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const checkFile = (file?: File) => {
    const error = file ? certificateFileError(file) ?? '' : '';
    fileInput.current?.setCustomValidity(error);
    setFileError(error); setFileName(file?.name ?? '');
  };
  const inputClass = 'w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-gray-800 dark:text-gray-200 transition-colors bg-transparent';
  return (
    <fieldset disabled={disabled} className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-8">
      <legend className="float-left w-full text-xl font-black text-green-900 dark:text-green-300 mb-3">Informasi Sertifikasi Benih</legend>
      <p className="clear-both text-sm text-gray-500 dark:text-gray-400 mb-5">Cantumkan sertifikat untuk produk atau lot benih ini. Dokumen hanya dapat diakses oleh supplier pemilik dan admin.</p>
      <input type="hidden" name="hasCertificate" value={String(hasCertificate)} />
      <div className="flex items-center justify-between gap-4 rounded-xl bg-green-50 dark:bg-gray-700/50 p-4 mb-6">
        <span id={`${id}-has-label`} className="text-sm font-bold text-green-900 dark:text-green-200">Produk Memiliki Sertifikat Benih Resmi?</span>
        <button type="button" role="switch" aria-checked={hasCertificate} aria-labelledby={`${id}-has-label`} onClick={() => { setHasCertificate(!hasCertificate); setFileName(''); setFileError(''); fileInput.current?.setCustomValidity(''); }} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:ring-4 focus-visible:ring-green-300 ${hasCertificate ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'}`}><span className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${hasCertificate ? 'translate-x-6' : 'translate-x-1'}`} /></button>
      </div>
      {hasCertificate && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Nomor sertifikat *<input className={inputClass} name="certificateNumber" required maxLength={120} defaultValue={certification?.number} placeholder="Sesuai dokumen sertifikat" /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Lembaga penerbit *<input className={inputClass} name="certificateIssuer" required maxLength={200} defaultValue={certification?.issuer} placeholder="Nama lembaga pada dokumen" /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Kelas benih *<select className={inputClass} name="certificateSeedClass" required value={seedClass} onChange={(event) => setSeedClass(event.target.value as SeedClass)}>
          <option value="" disabled>Pilih kelas benih</option>
          {Object.entries(seedClasses).map(([code, info]) => <option key={code} value={code}>{code} ({info.name})</option>)}
        </select>{seedClass && <span className="mt-2 block text-xs font-normal">Warna label: {seedClasses[seedClass].label}</span>}</label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Nomor lot / kelompok benih (opsional)<input className={inputClass} name="certificateLotNumber" maxLength={120} defaultValue={certification?.lotNumber ?? ''} /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Tanggal terbit (opsional)<input className={inputClass} type="date" name="certificateIssuedAt" max={new Date().toISOString().slice(0, 10)} value={issuedAt} onChange={(event) => setIssuedAt(event.target.value)} /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Masa berlaku (opsional)<input className={inputClass} type="date" name="certificateExpiresAt" min={issuedAt || undefined} defaultValue={certification?.expiresAt?.slice(0, 10)} /></label>
        <div className="md:col-span-2">
          <label htmlFor={`${id}-file`} className="text-sm font-bold text-gray-600 dark:text-gray-300">Dokumen sertifikat {certification ? '(ganti jika perlu)' : '*'}</label>
          <div onDragOver={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => {
            event.preventDefault(); setDragging(false);
            if (disabled || !fileInput.current) return;
            const file = event.dataTransfer.files[0];
            if (file) { const transfer = new DataTransfer(); transfer.items.add(file); fileInput.current.files = transfer.files; checkFile(file); }
          }} className={`mt-2 rounded-xl border-2 border-dashed p-5 transition-colors ${dragging ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30'}`}>
            <p className="mb-3 text-sm text-gray-500 dark:text-gray-300">Tarik berkas ke sini atau pilih dari perangkat.</p>
            <input ref={fileInput} id={`${id}-file`} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-green-100 file:px-3 file:py-2 file:text-green-800 dark:text-gray-200" type="file" name="certificateFile" accept=".pdf,.jpg,.jpeg,.png" required={!certification} aria-invalid={Boolean(fileError)} aria-describedby={`${id}-file-hint`} onChange={(event) => checkFile(event.target.files?.[0])} />
            <p id={`${id}-file-hint`} className="mt-3 text-xs text-gray-500 dark:text-gray-400">PDF, JPG, JPEG, atau PNG. Maksimal 5 MB.{certification?.documentName && ` Dokumen tersimpan: ${certification.documentName}`}</p>
            {fileName && !fileError && <p className="mt-2 break-all text-sm font-semibold text-green-700 dark:text-green-300">Berkas dipilih: {fileName}</p>}
            {fileError && <p role="alert" className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-300">{fileError}</p>}
          </div>
        </div>
      </div>}
      <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">Nomor dan informasi sertifikat akan terlihat pada produk di marketplace. BeliBiji hanya memeriksa dokumen yang dikirim, bukan menerbitkan sertifikat resmi.</p>
    </fieldset>
  );
}
