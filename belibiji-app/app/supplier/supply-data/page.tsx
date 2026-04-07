"use client";
import React from "react";
import { useRouter } from "next/navigation";

export default function SupplyDataPage() {
  const router = useRouter();

  // Fungsi helper untuk mengambil token dari cookies
  const getCookie = (name: string) => {
    if (typeof document === "undefined") return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // 1. Ambil Token dari Cookies dan Data Kebun dari LocalStorage
    const token = getCookie("token"); // Pastikan nama cookie di browser adalah 'token'
    const savedSupplier = JSON.parse(localStorage.getItem("temp_supplier") || "{}");

    if (!token) {
      alert("Sesi habis atau belum login. Silakan login kembali.");
      return router.push("/login");
    }

    try {
      // --- PROSES 1: Daftarkan Supplier (Data Kebun) ---
      const resSupplier = await fetch('http://localhost:5000/api/v1/supply/suppliers/apply', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Kirim token untuk authenticate
        },
        body: JSON.stringify(savedSupplier), // Mengirim farmName & farmLocation
      });

      if (!resSupplier.ok) {
        const errorData = await resSupplier.json();
        throw new Error(errorData.message || "Gagal mendaftarkan data kebun.");
      }

      // --- PROSES 2: Daftarkan Seed Variety (Data Benih) ---
      // Hanya jalan jika PROSES 1 Berhasil
      const resVariety = await fetch('http://localhost:5000/api/v1/supply/seed-varieties', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: formData.get("name"), // Nama Tumbuhan
          plantType: formData.get("plantType"), // Wajib diisi (misal: vegetable)
          originRegion: formData.get("originRegion"),
          conservationStatus: formData.get("conservationStatus"),
          description: formData.get("description"),
        }),
      });

      if (!resVariety.ok) {
        const errorVar = await resVariety.json();
        throw new Error(errorVar.message || "Gagal mendaftarkan varietas benih.");
      }

      // --- FINISH: Jika kedua POST sukses ---
      alert("Pengajuan Supplier dan Benih Berhasil!");
      localStorage.removeItem("temp_supplier"); // Hapus data sementara
      router.push('/marketplace');

    } catch (err: any) {
      console.error("Integrasi Error:", err);
      alert("Gagal: " + err.message);
    }
  };

  return (
    // Latarnya sekarang putih bersih agar fokus ke form
    <div className="min-h-screen bg-white flex flex-col items-center py-12 px-4">
      
      {/* Header atau Navigasi BeliBiji bisa ditaruh di sini [cite: 23] */}
      
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden border border-gray-100">
        
        {/* Progress Bar Indikator 3 Langkah Utama [cite: 120, 302] */}
        <div className="h-2.5 bg-gray-100 w-full">
          <div className="h-full bg-gradient-to-r from-yellow-400 to-green-500 w-full transition-all duration-500"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 md:p-14">
          <h1 className="text-4xl font-extrabold mb-8 text-gray-800 tracking-tight">
            Detail Produk & Benih
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            {/* Sesuai Ruang Lingkup: Penyuplai mengunggah foto standar kualitas [cite: 31, 34] */}

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">Nama Tumbuhan</label>
              <input type="text" name="name" className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" placeholder="Misal: Padi, Tomat, Cabai" required />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">Varietas Tumbuhan</label>
              <input type="text" name="plantType" className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" placeholder="Misal: IR64, Tomat Gondol" required />
            </div>

            
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">Status Konservasi</label>
              <select name="conservationStatus" className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent cursor-pointer">
                <option>Aman (Least Concern)</option>
                <option>Rentan (Vulnerable)</option>
                <option>Terancam Punah (Endangered)</option>
                <option>Kritis (Critically Endangered)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">Lokasi Asal Tumbuhan</label>
              <input type="text" name="originRegion" className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" placeholder="Contoh: Jawa Barat, Sumatera Utara" required />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">Deskripsi Tambahan</label>
              <textarea name="description" rows={4} className="w-full border-2 border-gray-100 rounded-xl p-4 focus:border-green-500 outline-none text-lg text-gray-800 transition-all bg-gray-50/30" placeholder="Ceritakan keunggulan atau cara perawatan benih ini agar menarik bagi pembeli..."></textarea>
            </div>
          </div>

          <div className="mt-14 flex flex-col md:flex-row items-center justify-between gap-4">
            <button 
              type="button" 
              onClick={() => router.back()} 
              className="w-full md:w-auto border-2 border-yellow-400 text-yellow-600 px-12 py-3.5 rounded-xl font-bold hover:bg-yellow-50 active:scale-95 transition-all text-center"
            >
              Kembali
            </button>
            <button 
              type="submit" 
              className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-green-500 text-white px-16 py-4 rounded-xl font-black text-xl shadow-[0_10px_20px_rgba(34,197,94,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              Kirim Pengajuan
            </button>
          </div>
        </form>
      </div>
      
      <p className="mt-8 text-gray-400 text-sm font-medium">
        © 2026 BeliBiji - Program Studi Teknik Informatika Unpad
      </p>
    </div>
  );
}