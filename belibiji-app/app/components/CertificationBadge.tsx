import { certificateExpired, certificationLabels, type ProductCertification } from '@/lib/certification';

export default function CertificationBadge({ certification }: { certification?: ProductCertification | null }) {
  if (!certification) return <span className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-semibold text-gray-600 dark:text-gray-300">Sertifikat belum dicantumkan</span>;
  const expired = certificateExpired(certification);
  const color = expired || certification.status === 'needs_revision'
    ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
    : certification.status === 'reviewed'
      ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
      : 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200';
  return <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-bold ${color}`}>{expired ? 'Masa berlaku berakhir' : certificationLabels[certification.status]}</span>;
}
