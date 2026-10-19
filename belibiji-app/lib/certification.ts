export interface ProductCertification {
  number: string;
  issuer: string;
  issuedAt: string;
  expiresAt: string | null;
  lotNumber: string | null;
  status: 'pending' | 'reviewed' | 'needs_revision';
  reviewedAt: string | null;
  documentName?: string;
  reviewNotes?: string | null;
  revision?: number;
}

export const certificationLabels = {
  pending: 'Menunggu pemeriksaan',
  reviewed: 'Dokumen diperiksa',
  needs_revision: 'Perlu perbaikan',
};

export const certificateExpired = (certificate: ProductCertification) => Boolean(certificate.expiresAt
  && certificate.expiresAt.slice(0, 10) < new Date().toISOString().slice(0, 10));

export const certificateFileError = (file: File | null) => {
  if (!file || file.size === 0) return 'Pilih dokumen sertifikat.';
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return 'Dokumen harus berupa PDF, JPG, atau PNG.';
  if (file.size > 5 * 1024 * 1024) return 'Ukuran dokumen maksimal 5 MB.';
  return null;
};

export async function downloadCertificate(url: string, token: string | null, name: string) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error((await response.json()).message || 'Gagal mengunduh dokumen.');
  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
