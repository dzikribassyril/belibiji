export type SeedClass = 'BR' | 'BP' | 'BD';
export type CertificationStatus = 'pending' | 'reviewed' | 'needs_revision';

export interface ProductCertification {
  number: string;
  issuer: string;
  seedClass: SeedClass;
  issuedAt: string | null;
  expiresAt: string | null;
  lotNumber: string | null;
  status: CertificationStatus;
  reviewedAt: string | null;
}

export interface PrivateProductCertification extends ProductCertification {
  documentName: string;
  documentMime: 'application/pdf' | 'image/jpeg' | 'image/png';
  reviewNotes: string | null;
  revision: number;
  updatedAt: string;
}

export const seedClasses = {
  BR: { name: 'Benih Sebar', label: 'Biru', color: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-200' },
  BP: { name: 'Benih Pokok', label: 'Ungu', color: 'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-900/30 dark:text-purple-200' },
  BD: { name: 'Benih Dasar', label: 'Putih', color: 'border-gray-300 bg-white text-gray-700 dark:border-gray-500 dark:bg-gray-700 dark:text-gray-100' },
} satisfies Record<SeedClass, { name: string; label: string; color: string }>;

export const certificationLabels: Record<CertificationStatus, string> = {
  pending: 'Menunggu Tinjauan Admin',
  reviewed: 'Terverifikasi BeliBiji',
  needs_revision: 'Perlu Revisi Supplier',
};

export const certificateExpired = (certificate: ProductCertification) => Boolean(certificate.expiresAt
  && certificate.expiresAt.slice(0, 10) < new Date().toISOString().slice(0, 10));

export const formatCertificateDate = (value?: string | null) => {
  if (!value || !Number.isFinite(new Date(value).getTime())) return 'Tidak dicantumkan';
  return new Date(value).toLocaleDateString('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
};

export const certificateFileError = (file: File | null) => {
  if (!file || file.size === 0) return 'Pilih dokumen sertifikat.';
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name) || !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return 'Dokumen harus berupa PDF, JPG, JPEG, atau PNG.';
  if (file.size > 5 * 1024 * 1024) return 'Ukuran dokumen maksimal 5 MB.';
  return null;
};

// Used by both supplier forms before starting any API request.
export const certificateFormError = (data: FormData, hasExistingDocument = false) => {
  const file = data.get('certificateFile');
  if (!(file instanceof File) || !file.size) data.delete('certificateFile');
  if (data.get('hasCertificate') !== 'true') {
    for (const key of [...data.keys()]) if (key.startsWith('certificate')) data.delete(key);
    return null;
  }
  const number = String(data.get('certificateNumber') ?? '').trim();
  const issuer = String(data.get('certificateIssuer') ?? '').trim();
  if (!number || number.length > 120) return 'Nomor sertifikat wajib diisi, maksimal 120 karakter.';
  if (!issuer || issuer.length > 200) return 'Lembaga penerbit wajib diisi, maksimal 200 karakter.';
  if (!Object.hasOwn(seedClasses, String(data.get('certificateSeedClass')))) return 'Pilih kelas benih BR, BP, atau BD.';
  if (file instanceof File && file.size) {
    const error = certificateFileError(file);
    if (error) return error;
  } else if (!hasExistingDocument) return 'Pilih dokumen sertifikat.';
  const issuedAt = String(data.get('certificateIssuedAt') || '');
  const expiresAt = String(data.get('certificateExpiresAt') || '');
  for (const value of [issuedAt, expiresAt]) {
    if (value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(new Date(value).getTime()) || new Date(value).toISOString().slice(0, 10) !== value)) return 'Tanggal sertifikat tidak valid.';
  }
  if (issuedAt && issuedAt > new Date().toISOString().slice(0, 10)) return 'Tanggal terbit tidak boleh di masa depan.';
  if (issuedAt && expiresAt && expiresAt < issuedAt) return 'Masa berlaku tidak boleh sebelum tanggal terbit.';
  return null;
};
