"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api/auth";

export default function SupplierDataPage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/auth/login");
    }
  }, [router]);

 const handleNext = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const dataKebun = {
      farmName: formData.get("farmName"),
      farmLocation: formData.get("farmLocation"),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem("temp_supplier", JSON.stringify(dataKebun));
    }
    
    router.push("/supplier/supply-data");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-12 px-4">
      
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden border border-gray-100">
      
        <div className="h-2.5 bg-gray-100 w-full">
          <div className="h-full bg-gradient-to-r from-yellow-400 to-green-500 transition-all duration-500"></div>
        </div>

        <form onSubmit={handleNext} className="p-10 md:p-14">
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
              className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-green-500 text-white px-16 py-4 rounded-xl font-black text-xl shadow-[0_10px_20px_rgba(34,197,94,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              Selanjutnya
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