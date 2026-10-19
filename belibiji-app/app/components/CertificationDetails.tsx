import CertificationBadge from './CertificationBadge';
import type { ProductCertification } from '@/lib/certification';

export default function CertificationDetails({ certification }: { certification?: ProductCertification | null }) {
  const date = (value: string) => new Date(value).toLocaleDateString('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <section className="rounded-2xl border border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 md:p-6 my-6">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h3 className="font-black text-lg text-green-900 dark:text-green-300">Informasi Sertifikasi Benih</h3>
        <CertificationBadge certification={certification} />
      </div>
      {certification ? (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            ['Nomor sertifikat', certification.number], ['Lembaga penerbit', certification.issuer],
            ['Tanggal terbit', date(certification.issuedAt)], ['Berlaku sampai', certification.expiresAt ? date(certification.expiresAt) : 'Tidak dicantumkan'],
            ['Nomor lot / kelompok benih', certification.lotNumber || 'Tidak dicantumkan'],
            ['Pemeriksaan admin', certification.reviewedAt ? date(certification.reviewedAt) : 'Belum diperiksa'],
          ].map(([label, value]) => <div key={label}><dt className="text-gray-500 dark:text-gray-400 mb-1">{label}</dt><dd className="font-semibold text-gray-800 dark:text-gray-100 break-words">{value}</dd></div>)}
        </dl>
      ) : <p className="text-sm text-gray-500 dark:text-gray-400">Supplier belum mencantumkan informasi sertifikat untuk produk ini.</p>}
      <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-gray-400">Informasi berasal dari dokumen supplier. Pemeriksaan admin BeliBiji bukan penerbitan sertifikat atau verifikasi resmi oleh lembaga penerbit.</p>
    </section>
  );
}
