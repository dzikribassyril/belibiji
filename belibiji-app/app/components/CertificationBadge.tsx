import { certificateExpired, certificationLabels, type ProductCertification } from '@/lib/certification';
import SeedClassBadge from './SeedClassBadge';

export default function CertificationBadge({ certification, publicView = false, showClass = false }: { certification?: ProductCertification | null; publicView?: boolean; showClass?: boolean }) {
  if (publicView && (!certification || certification.status !== 'reviewed')) return null;
  if (!certification) return <span className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-semibold text-gray-600 dark:text-gray-300">Sertifikat belum dicantumkan</span>;
  const expired = certificateExpired(certification);
  const color = (expired && publicView) || certification.status === 'needs_revision'
    ? 'bg-rose-50 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200'
    : certification.status === 'reviewed'
      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
      : 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200';
  return <div className="flex flex-wrap items-center gap-2">
    <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${color}`}>
      {!expired && certification.status === 'reviewed' && <span aria-hidden="true">✓</span>}
      {expired && publicView ? 'Masa berlaku berakhir' : publicView ? 'Benih Bersertifikat' : certificationLabels[certification.status]}
    </span>
    {expired && !publicView && <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800 dark:bg-rose-900/30 dark:text-rose-200">Masa berlaku berakhir</span>}
    {showClass && <SeedClassBadge seedClass={certification.seedClass} />}
  </div>;
}
