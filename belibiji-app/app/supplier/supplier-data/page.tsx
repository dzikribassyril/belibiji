"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api/auth";

export default function SupplierDataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuthAndStatus = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth/login");
        return;
      }
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
        const suppRes = await fetch(`${apiUrl}/api/v1/supply/suppliers/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store'
        });
        if (suppRes.ok) {
          // If already a supplier, hard redirect to marketplace to update cache
          window.location.href = "/marketplace";
        } else {
          setIsChecking(false);
        }
      } catch (e) {
        console.error(e);
        setIsChecking(false);
      }
    };
    checkAuthAndStatus();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const dataKebun = {
      farmName: formData.get("farmName"),
      farmLocation: formData.get("farmLocation"),
    };

    try {
      const token = getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/v1/supply/suppliers/apply`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(dataKebun),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Gagal mendaftarkan data kebun.");
      }

      alert("Pendaftaran berhasil! Harap tunggu verifikasi dari admin.");
      window.location.href = "/marketplace";
    } catch (err: any) {
      console.error(err);
      alert("Gagal: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isChecking) {
    return <div className="min-h-screen bg-white flex justify-center items-center text-gray-500 font-bold">Memeriksa status pendaftaran...</div>;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-12 px-4">
      
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden border border-gray-100">
      
        <div className="h-2.5 bg-gray-100 w-full">
          <div className="h-full bg-gradient-to-r from-yellow-400 to-green-500 transition-all duration-500"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 md:p-14">
          <h1 className="text-4xl font-extrabold mb-8 text-gray-800 tracking-tight">
            Data Kebun
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">
                Nama Kebun / Petani
              </label>
              <input 
                type="text" 
                name = "farmName"
                className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" 
                placeholder="Contoh: Kebun Berkah Jatinangor" 
                required 
              />
            </div>

            {/* Input E-Mail 
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">
                E-Mail
              </label>
              <input 
                type="email" 
                className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" 
                placeholder="example@email.com" 
                required 
              />
            </div>*/}

            <div className="md:col-span-2 space-y-2">
              <label className="block text-sm font-bold text-gray-600 uppercase tracking-wider">
                Lokasi Kebun (Daerah Asal)
              </label>
              <input 
                type="text" 
                name="farmLocation"
                className="w-full border-b-2 border-gray-200 focus:border-green-500 outline-none py-2 text-lg text-gray-800 transition-colors bg-transparent" 
                placeholder="Contoh: Sumedang, Jawa Barat" 
                required 
              />
            </div>
          </div>

          <div className="mt-14 flex flex-col md:flex-row items-center justify-between gap-4">
            <button 
              type="button" 
              onClick={() => router.push('/marketplace')} 
              className="w-full md:w-auto border-2 border-yellow-400 text-yellow-600 px-12 py-3.5 rounded-xl font-bold hover:bg-yellow-50 active:scale-95 transition-all text-center"
            >
              Kembali
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-green-500 text-white px-16 py-4 rounded-xl font-black text-xl shadow-[0_10px_20px_rgba(34,197,94,0.3)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Mengirim..." : "Kirim Pendaftaran"}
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