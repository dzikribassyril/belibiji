"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api/auth";
import Header from "@/app/components/Header";

export default function SupplierDataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notif, setNotif] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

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

    if (loading) return;

    setNotif(null);

    const formData = new FormData(e.currentTarget);
    const farmName = String(formData.get("farmName")) ?? "".trim();
    const farmLocation = String(formData.get("farmLocation")) ?? "".trim();
    const contactPhone = String(formData.get("contactPhone")) ?? "".trim();

    const newErrors: Record<string, string> = {};
    if (!farmName) newErrors.farmName = "Nama kebun wajib diisi.";
    if (!farmLocation) newErrors.farmLocation = "Lokasi kebun wajib diisi.";
    if (!contactPhone) newErrors.contactPhone = "Nomor telepon wajib diisi."
    else if (!/^\0-9]{10,15}$/.test(contactPhone)) newErrors.contactPhone = "Nomor telepon harus berisi 10-15 digit angka.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return; 

    setLoading(true);

    try {
      const token = getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/v1/supply/suppliers/apply`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ farmName, farmLocation, contactPhone }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal mendaftarkan data kebun.");
      }

      setNotif({ type: 'success', msg: "Pendaftaran berhasil! Harap tunggu verifikasi dari admin." });
    }catch (err: any) {
      console.error(err);
      setNotif({ type: 'error', msg: err instanceof Error ? err.message : "Pendaftaran gagal dikirim." });
    }
    finally{setLoading(false);}
  };

  if (isChecking) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900">
        <Header />
        <div className="flex justify-center items-center py-24 text-gray-500 dark:text-gray-400 font-bold">Memeriksa status pendaftaran...</div>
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
          Daftar Jadi Supplier
        </h1>
        <p className="text-xl max-w-2xl">
          Jual produk benihmu ke seluruh Indonesia bersama BeliBiji
        </p>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] overflow-hidden border border-gray-100 dark:border-gray-700">

          <div className="h-2.5 bg-gray-100 dark:bg-gray-700 w-full">
            <div className="h-full bg-gradient-to-r from-yellow-400 to-green-500 transition-all duration-500"></div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-10 md:p-14">
            <h2 className="text-3xl font-black mb-8 text-gray-800 dark:text-white tracking-tight">
              Data Kebun
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Nama Kebun / Petani
                </label>
                <input
                  type="text"
                  name="farmName"
                  className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent"
                  placeholder="Contoh: Kebun Berkah Jatinangor"
                  required
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Lokasi Kebun (Daerah Asal)
                </label>
                <input
                  type="text"
                  name="farmLocation"
                  className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent"
                  placeholder="Contoh: Sumedang, Jawa Barat"
                  required
                />

              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Nomor Kontak Kebun
                </label>
                <input
                  type="text"
                  name="contactPhone"
                  className="w-full border-b-2 border-gray-200 dark:border-gray-600 focus:border-green-500 outline-none py-2 text-lg text-gray-800 dark:text-gray-200 transition-colors bg-transparent"
                  placeholder="Contoh: 081234567890"
                  required
                />
              </div>
            </div>


            <div className="mt-14 flex flex-col md:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => router.push('/marketplace')}
                className="w-full md:w-auto border-2 border-yellow-400 text-yellow-600 px-12 py-3.5 rounded-xl font-bold hover:bg-yellow-50 dark:hover:bg-yellow-900/20 active:scale-95 transition-all text-center"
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
      </main>
    </div>
  );
}