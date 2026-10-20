'use client';

import { useState } from 'react';
import { certificateFileError, type ProductCertification } from '@/lib/certification';

export default function CertificationFields({ certification, disabled = false }: { certification?: ProductCertification | null; disabled?: boolean }) {
  const [hasCertificate, setHasCertificate] = useState(Boolean(certification));
  const inputClass = 'w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-gray-800 dark:text-gray-200 transition-colors bg-transparent';
  return (
    <fieldset disabled={disabled} className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-8">
      <legend className="float-left w-full text-xl font-black text-green-900 dark:text-green-300 mb-3">Informasi Sertifikasi Benih</legend>
      <p className="clear-both text-sm text-gray-500 dark:text-gray-400 mb-5">Cantumkan sertifikat untuk produk atau lot benih ini. Dokumen hanya dapat diakses oleh supplier pemilik dan admin.</p>
      <label className="block text-sm font-bold text-gray-600 dark:text-gray-300 mb-6">
        Kepemilikan sertifikat
        <select name="hasCertificate" className={`${inputClass} mt-1`} value={String(hasCertificate)} onChange={(event) => setHasCertificate(event.target.value === 'true')}>
          <option value="false">Belum memiliki / belum dicantumkan</option>
          <option value="true">Memiliki sertifikat</option>
        </select>
      </label>
      {hasCertificate && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Nomor sertifikat *<input className={inputClass} name="certificateNumber" required maxLength={120} defaultValue={certification?.number} placeholder="Sesuai dokumen sertifikat" /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Lembaga penerbit *<input className={inputClass} name="certificateIssuer" required maxLength={200} defaultValue={certification?.issuer} placeholder="Nama lembaga pada dokumen" /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Tanggal terbit *<input className={inputClass} type="date" name="certificateIssuedAt" required max={new Date().toISOString().slice(0, 10)} defaultValue={certification?.issuedAt.slice(0, 10)} /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Berlaku sampai (opsional)<input className={inputClass} type="date" name="certificateExpiresAt" defaultValue={certification?.expiresAt?.slice(0, 10)} /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Nomor lot / kelompok benih (opsional)<input className={inputClass} name="certificateLotNumber" maxLength={120} defaultValue={certification?.lotNumber ?? ''} /></label>
        <label className="text-sm font-bold text-gray-600 dark:text-gray-300">Dokumen sertifikat {certification ? '(ganti jika perlu)' : '*'}
          <input className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-green-50 file:px-3 file:py-2 file:text-green-700 dark:text-gray-200" type="file" name="certificateFile" accept=".pdf,.jpg,.jpeg,.png" required={!certification} onChange={(event) => { const file = event.target.files?.[0]; event.target.setCustomValidity(file ? certificateFileError(file) ?? '' : ''); event.target.reportValidity(); }} />
          <span className="block mt-2 text-xs font-normal text-gray-500 dark:text-gray-400">PDF, JPG, atau PNG, maksimal 5 MB.{certification?.documentName && ` Dokumen tersimpan: ${certification.documentName}`}</span>
        </label>
      </div>}
      <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">Nomor dan informasi sertifikat akan terlihat pada produk di marketplace. BeliBiji hanya memeriksa dokumen yang dikirim, bukan menerbitkan sertifikat resmi.</p>
    </fieldset>
  );
}
