"use client"; // Wajib jika menggunakan useState di Next.js App Router
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';

export default function MainPage() {
  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Content (Sama seperti sebelumnya) */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-5 bg-white">
        <h1 className="text-6xl font-black m-0 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent">BeliBiji</h1>
        <p className="text-xl font-bold text-black my-2.5 mx-0">Solusi Benih Unggul dalam Satu Genggaman.</p>
        <button className="px-10 py-4 text-lg font-bold text-white rounded-full bg-gradient-to-r from-yellow-400 to-green-400 shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-yellow-200 active:scale-95">Mulai Cari Benih</button>
        <p className="mt-4 text-yellow-400 text-sm font-semibold underline cursor-pointer">Bingung memilih benih?</p>
      </section>

      {/* Popular Section with Background */}
      <section className="bg-cover bg-center py-10 px-5 rounded-t-3xl -mt-5" style={{ backgroundImage: "url('/asset/greenhouse-bg.jpg')" }}>
        <div className="bg-white rounded-2xl p-8 min-h-72 shadow-lg">
          <h2 className="text-2xl font-bold mb-5">Benih Populer</h2>

          {/* Grid kartu benih bisa Anda tambahkan di sini seperti sebelumnya */}
          <div className="flex gap-5">
             <div className="w-48 h-60 border-4 border-black rounded-xl"></div>
             <div className="w-48 h-60 border-4 border-black rounded-xl"></div>
             <div className="w-48 h-60 border-4 border-black rounded-xl"></div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}