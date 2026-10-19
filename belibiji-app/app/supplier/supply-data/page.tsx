"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api/auth";
import Header from "@/app/components/Header";
import CertificationFields from '@/app/components/CertificationFields';
import SupplierCertificationList from './SupplierCertificationList';
import { certificateFileError } from '@/lib/certification';

export default function SupplyDataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [message, setMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const checkStatus = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth/login");
        return;
      }
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supplierId) return;
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get('certificateFile');
    if (formData.get('hasCertificate') === 'true') {
      const error = certificateFileError(file instanceof File ? file : null);
      if (error) { setMessage(error); return; }
      const issuedAt = String(formData.get('certificateIssuedAt'));
      const expiresAt = String(formData.get('certificateExpiresAt') || '');
      if (expiresAt && expiresAt < issuedAt) { setMessage('Masa berlaku tidak boleh sebelum tanggal terbit.'); return; }
    }
    setLoading(true); setMessage('');
    
    const token = getToken(); 
    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

    try {
      // --- PROSES 1: Daftarkan Seed Variety (Data Benih) ---
      const resVariety = await fetch(`${apiUrl}/api/v1/supply/seed-varieties`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: formData.get("name"),
          plantType: formData.get("plantType"), 
          originRegion: formData.get("originRegion"),
          conservationStatus: formData.get("conservationStatus"),
          description: formData.get("description"),
        }),
      });

      if (!resVariety.ok) {
        const errorVar = await resVariety.json();
        throw new Error(errorVar.message || "Gagal mendaftarkan varietas benih.");
      }
      
      const varietyData = await resVariety.json();
      const varietyId = varietyData.data.varietyId;

      // --- PROSES 2: Ambil satu Gudang Default ---
      const resWh = await fetch(`${apiUrl}/api/v1/supply/warehouses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!resWh.ok) throw new Error("Gagal mengambil data gudang");
      const whData = await resWh.json();
      if (!whData.data || whData.data.length === 0) throw new Error("Tidak ada gudang tersedia di sistem");
      const warehouseId = whData.data[0].warehouseId;

      // --- PROSES 3: Buat Product Request ---
      const productData = new FormData();
      productData.set('varietyId', varietyId);
      productData.set('warehouseId', warehouseId);
      productData.set('productName', String(formData.get('name')));
      productData.set('category', 'other');
      productData.set('price', '0');
      productData.set('quantity', '0');
      productData.set('description', String(formData.get('description') || ''));
      for (const [key, value] of formData.entries()) {
        if (key === 'hasCertificate' || key.startsWith('certificate')) productData.append(key, value);
      }
      const resProduct = await fetch(`${apiUrl}/api/v1/supply/suppliers/${supplierId}/products`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}` 
        },
        body: productData,
      });

      if (!resProduct.ok) {
        const errorProd = await resProduct.json();
        throw new Error(errorProd.message || "Gagal membuat pengajuan produk.");
      }

      // --- FINISH ---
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
        <h1 className="text-6xl mb-5 max-w-6xl font-black">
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

          <form onSubmit={handleSubmit} className="p-10 md:p-14">
            <h2 className="text-3xl font-black mb-8 text-gray-800 dark:text-white tracking-tight">
              Detail Produk &amp; Benih
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Nama Tumbuhan</label>
                <input type="text" name="name" className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent" placeholder="Misal: Padi, Tomat, Cabai" required />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Varietas Tumbuhan</label>
                <input type="text" name="plantType" className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent" placeholder="Misal: IR64, Tomat Gondol" required />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status Konservasi</label>
                <select name="conservationStatus" className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent cursor-pointer">
                  <option>Aman (Least Concern)</option>
                  <option>Rentan (Vulnerable)</option>
                  <option>Terancam Punah (Endangered)</option>
                  <option>Kritis (Critically Endangered)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Lokasi Asal Tumbuhan</label>
                <input type="text" name="originRegion" className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent" placeholder="Contoh: Jawa Barat, Sumatera Utara" required />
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
                disabled={loading}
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
