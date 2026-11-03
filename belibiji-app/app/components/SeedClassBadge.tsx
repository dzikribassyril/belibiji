import { seedClasses, type SeedClass } from '@/lib/certification';

export default function SeedClassBadge({ seedClass }: { seedClass?: SeedClass | null }) {
  const info = seedClass ? seedClasses[seedClass] : undefined;
  if (!info) return <span className="text-xs text-gray-500">Kelas belum dicantumkan</span>;
  return <span title={`Label ${info.label}`} className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-semibold ${info.color}`}>{seedClass} - {info.name}</span>;
}
