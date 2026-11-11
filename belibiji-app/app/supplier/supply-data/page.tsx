"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api/auth";
import Header from "@/app/components/Header";
import CertificationFields from '@/app/components/CertificationFields';
import SupplierCertificationList from './SupplierCertificationList';
import { certificateFormError } from '@/lib/certification';
import { certificationApi } from '@/lib/api/certification';
import { getApiBaseUrl } from '@/lib/api-config';

interface SeedVarietyOption {
  varietyId: string;
  name: string;
  plantType: string;
}

export default function SupplyDataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [message, setMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [varieties, setVarieties] = useState<SeedVarietyOption[] | null>(null);
  const [varietyError, setVarietyError] = useState('');

  useEffect(() => {
    const checkStatus = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth/login");
        return;
      }
      try {
        const apiUrl = getApiBaseUrl();
        const res = await fetch(`${apiUrl}/api/v1/supply/suppliers/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store'
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data?.verificationStatus !== 'verified') {
            alert("Akses Ditolak: Halaman ini khusus untuk Supplier yang sudah terverifikasi.");
            window.location.href = "/marketplace";
          } else {
            setSupplierId(data.data.supplierId);
            setIsChecking(false);
          }
        } else {
          alert("Anda belum terdaftar sebagai supplier.");
          window.location.href = "/marketplace";
        }
      } catch (e) {
        console.error(e);
        setIsChecking(false);
      }
    };
    checkStatus();
  }, [router]);

  useEffect(() => {
    if (!supplierId) return;
    const controller = new AbortController();

    const loadVarieties = async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/v1/supply/seed-varieties`, {
          headers: { Authorization: `Bearer ${getToken()}` },
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Gagal memuat daftar varietas.');
        const { data }: { data: SeedVarietyOption[] } = await response.json();
        if (!controller.signal.aborted) setVarieties(data);
      } catch {
        if (!controller.signal.aborted) {
          setVarietyError('Gagal memuat daftar varietas. Muat ulang halaman untuk mencoba lagi.');
        }
      }
    };

    void loadVarieties();
    return () => controller.abort();
  }, [supplierId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supplierId) return;
    const form = e.currentTarget;
    const formData = new FormData(form);
    const varietyId = formData.get('varietyId');
    if (typeof varietyId !== 'string' || !varieties?.some((variety) => variety.varietyId === varietyId)) {
      setMessage('Pilih varietas benih yang tersedia di katalog.');
      return;
    }
    const productName = String(formData.get('productName') ?? '').trim();
    if (!productName) {
      setMessage('Nama produk wajib diisi.');
      return;
    }
    const error = certificateFormError(formData);
    if (error) { setMessage(error); return; }
    setLoading(true); setMessage('');
    
    const token = getToken(); 
    const apiUrl = getApiBaseUrl();

    try {
      const resWh = await fetch(`${apiUrl}/api/v1/supply/warehouses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!resWh.ok) throw new Error("Gagal mengambil data gudang");
      const whData = await resWh.json();
      if (!whData.data || whData.data.length === 0) throw new Error("Tidak ada gudang tersedia di sistem");
      const warehouseId = whData.data[0].warehouseId;

      const productData = new FormData();
      productData.set('varietyId', varietyId);
      productData.set('warehouseId', warehouseId);
      productData.set('productName', productName);
      productData.set('category', 'other');
      productData.set('price', '0');
      productData.set('quantity', '0');
      productData.set('description', String(formData.get('description') || ''));
      for (const [key, value] of formData.entries()) {
        if (key === 'hasCertificate' || key.startsWith('certificate')) productData.append(key, value);
      }
      await certificationApi.createProduct(supplierId, productData);

      form.reset();
      setRefreshKey((value) => value + 1);
      setMessage('Pengajuan produk berhasil. Lihat status dan catatan admin di Pengajuan Produk Saya.');

    } catch (err: unknown) {
      console.error("Integrasi Error:", err);
      setMessage(err instanceof Error ? err.message : 'Gagal membuat pengajuan.');
    } finally {
      setLoading(false);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900">
        <Header />
        <div className="flex justify-center items-center py-24 text-gray-500 dark:text-gray-400 font-bold">Memeriksa status verifikasi...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 font-sans transition-colors">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('/asset/marketplace.png')",
        }}
      >
        <h1 className="text-4xl md:text-6xl mb-5 max-w-6xl font-black">
          Ajukan Produk Baru
        </h1>
        <p className="text-xl max-w-2xl">
          Lengkapi detail benih atau produk yang ingin kamu jual
        </p>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10 max-w-4xl mx-auto">
        {message && <p role="status" className="mb-6 rounded-xl bg-white dark:bg-gray-800 border border-green-200 dark:border-gray-600 p-4 text-green-900 dark:text-green-200">{message}</p>}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] overflow-hidden border border-gray-100 dark:border-gray-700">

          <div className="h-2.5 bg-gray-100 dark:bg-gray-700 w-full">
            <div className="h-full bg-gradient-to-r from-yellow-400 to-green-500 w-full transition-all duration-500"></div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-14">
            <h2 className="text-3xl font-black mb-8 text-gray-800 dark:text-white tracking-tight">
              Detail Produk &amp; Benih
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">

              <div className="space-y-2">
                <label htmlFor="productName" className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Nama Produk</label>
                <input id="productName" type="text" name="productName" className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent" placeholder="Misal: Benih Padi IR64" required />
              </div>

              <div className="space-y-2">
                <label htmlFor="varietyId" className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Varietas Benih</label>
                <select id="varietyId" name="varietyId" required defaultValue="" disabled={loading || !varieties?.length} className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent cursor-pointer disabled:opacity-50">
                  <option value="" disabled>{!varieties && !varietyError ? 'Memuat daftar varietas...' : 'Pilih varietas benih'}</option>
                  {varieties?.map((variety) => (
                    <option key={variety.varietyId} value={variety.varietyId}>{variety.name} ({variety.plantType})</option>
                  ))}
                </select>
                {varietyError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{varietyError}</p>}
                {varieties?.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada varietas di katalog. Hubungi admin untuk menambahkan varietas benih.</p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Deskripsi Tambahan</label>
                <textarea name="description" rows={4} className="w-full border-2 border-gray-100 dark:border-gray-600 rounded-xl p-4 focus:border-green-500 outline-none text-lg text-gray-800 dark:text-gray-200 transition-all bg-gray-50/30 dark:bg-gray-700/30" placeholder="Ceritakan keunggulan atau cara perawatan benih ini agar menarik bagi pembeli..."></textarea>
              </div>
            </div>

            <CertificationFields key={refreshKey} disabled={loading} />
            <div className="mt-14 flex flex-col md:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="w-full md:w-auto border-2 border-yellow-400 text-yellow-600 px-12 py-3.5 rounded-xl font-bold hover:bg-yellow-50 dark:hover:bg-yellow-900/20 active:scale-95 transition-all text-center"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={loading || !varieties?.length}
                className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-green-500 text-white px-16 py-4 rounded-xl font-black text-xl shadow-[0_10px_20px_rgba(34,197,94,0.3)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Kirim Pengajuan"}
              </button>
            </div>
          </form>
        </div>
        {supplierId && <SupplierCertificationList supplierId={supplierId} refreshKey={refreshKey} />}
      </main>
    </div>
  );
}
