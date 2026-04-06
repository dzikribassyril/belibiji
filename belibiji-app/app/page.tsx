"use client"; // Wajib jika menggunakan useState di Next.js App Router
import { useState } from 'react';

export default function MainPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      {/* Overlay Gelap saat menu terbuka (opsional, seperti di gambar) */}
      {isMenuOpen && <div className="fixed inset-0 backdrop-blur-sm z-50" onClick={() => setIsMenuOpen(false)} />}

      <nav className="flex justify-between items-center px-5 py-4 bg-white border-b-2 border-gray-100">
        <div className="text-2xl font-extrabold text-yellow-400">
          Beli<span className="text-green-400">Biji</span>
        </div>
        <div className="flex gap-6 items-center">
          <a href="/" className="bg-gradient-to-r from-yellow-400 to-green-400 px-4 py-1.5 rounded-full text-white no-underline font-semibold">Home</a>
          <a href="/marketplace" className="text-gray-800 font-semibold no-underline">Marketplace</a>
          <a href="/donate" className="text-gray-800 font-semibold no-underline">Donasi</a>
          <a href="/about" className="text-gray-800 font-semibold no-underline">Tentang Kami</a>
          <span className="text-xl">🔔</span>

          {/* Tombol Profil */}
          <div className="relative cursor-pointer">
            <div
              className="relative text-xl"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              👤
              <span className="absolute -top-1 -right-2 bg-red-700 text-white text-xs px-1.5 py-0.5 rounded-full border border-white">67</span>
            </div>

            {/* Floating Menu */}
            {isMenuOpen && (
              <div className="absolute top-12 right-0 w-72 bg-white rounded-2xl p-5 shadow-2xl z-50 border-2 border-green-400">
                <div className="relative mb-5">
                  <button className="absolute top-0 right-0 bg-none border-none font-bold cursor-pointer text-lg" onClick={() => setIsMenuOpen(false)}>X</button>
                  <div className="flex items-center gap-4 mt-2.5">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex justify-center items-center text-xl">👤</div>
                    <h3 className="font-bold">Username</h3>
                  </div>
                </div>

                <ul className="list-none p-0 m-0">
                  <li className="py-3 font-bold text-lg border-b border-gray-100 flex justify-between items-center">Profil</li>
                  <li className="py-3 font-bold text-lg border-b border-gray-100 flex justify-between items-center">
                    Keranjang <span className="bg-red-700 text-white px-2 py-0.5 rounded-full text-sm">67</span>
                  </li>
                  <li className="py-3 font-bold text-lg border-b border-gray-100 flex justify-between items-center">Riwayat Donasi</li>
                  <li className="py-3 font-bold text-lg border-b border-gray-100 flex justify-between items-center">Edit Profil</li>
                  <li className="py-3 font-bold text-lg border-b border-gray-100 flex justify-between items-center">Pengaturan</li>
                </ul>

                <div className="mt-10 text-red-500 font-bold text-lg cursor-pointer">Keluar</div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Content (Sama seperti sebelumnya) */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-5 bg-white">
        <h1 className="text-6xl font-black m-0 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent">BeliBiji</h1>
        <p className="text-xl font-bold text-black my-2.5 mx-0">Solusi Benih Unggul dalam Satu Genggaman.</p>
        <button className="px-10 py-4 text-lg font-bold text-white border-none rounded-full bg-gradient-to-r from-yellow-400 to-green-400 cursor-pointer shadow-lg">Mulai Cari Benih</button>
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
    </div>
  );
}