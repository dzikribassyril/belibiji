import CertificationBadge from './CertificationBadge';
import SeedClassBadge from './SeedClassBadge';
import { formatCertificateDate, seedClasses, type ProductCertification } from '@/lib/certification';

export default function CertificationDetails({ certification }: { certification?: ProductCertification | null }) {
  const seedClass = certification?.seedClass ? seedClasses[certification.seedClass] : undefined;
  return (
    <section className="rounded-2xl border border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 md:p-6 my-6">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h3 className="font-black text-lg text-green-900 dark:text-green-300">Informasi Sertifikasi Benih</h3>
        <CertificationBadge certification={certification} />
      </div>
      {certification ? <>
        <div className="mb-5 rounded-xl bg-gray-50 dark:bg-gray-900/40 p-4">
          <SeedClassBadge seedClass={certification.seedClass} />
          {seedClass && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{seedClass.name} menggunakan label berwarna {seedClass.label.toLowerCase()}.</p>}
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            ['Nomor sertifikat', certification.number], ['Lembaga penerbit', certification.issuer],
            ['Tanggal terbit', formatCertificateDate(certification.issuedAt)], ['Masa berlaku benih', formatCertificateDate(certification.expiresAt)],
            ['Nomor lot / kelompok benih', certification.lotNumber || 'Tidak dicantumkan'],
            ['Pemeriksaan admin', certification.reviewedAt ? formatCertificateDate(certification.reviewedAt) : 'Belum diperiksa'],
          ].map(([label, value]) => <div key={label}><dt className="text-gray-500 dark:text-gray-400 mb-1">{label}</dt><dd className="font-semibold text-gray-800 dark:text-gray-100 break-words">{value}</dd></div>)}
        </dl>
      </> : <p className="text-sm text-gray-500 dark:text-gray-400">Supplier belum mencantumkan informasi sertifikat untuk produk ini.</p>}
      <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-gray-400">Verifikasi BeliBiji berdasarkan pemeriksaan dokumen supplier. Penerbitan dan keaslian sertifikat merupakan kewenangan lembaga penerbit.</p>
    </section>
  );
}
