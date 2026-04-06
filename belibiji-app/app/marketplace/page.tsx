"use client";

import { useState } from "react";

export default function Marketplace() {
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
          <a href="/" className="text-gray-800 font-semibold no-underline">Home</a>
          <a href="/marketplace" className="bg-gradient-to-r from-yellow-400 to-green-400 px-4 py-1.5 rounded-full text-white no-underline font-semibold">Marketplace</a>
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

      {/* Hero Banner */}
      <section className="relative h-96 bg-gradient-to-r from-black/40 to-black/40 bg-cover bg-center flex flex-col justify-center px-5 text-white" style={{ backgroundImage: "url('/asset/seeds.jpg')" }}>
        <h1 className="text-4xl mb-5 max-w-2xl">Jual Beli Benih dan Hasil Panen</h1>
        <button className="w-fit px-8 py-3 bg-gradient-to-r from-yellow-400 to-green-400 text-white text-lg font-bold rounded-lg cursor-pointer">Jual Produk</button>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl">Populer</h2>
          <input
            type="text"
            placeholder="Cari di sini..."
            className="w-96 px-5 py-2 border-2 border-gray-300 rounded-full outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {/* Contoh Looping Produk */}
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="border-4 border-yellow-100 rounded-xl overflow-hidden aspect-square">
              <img src={`/asset/item(${item}).jpg`} alt="Benih" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </main>

      {/* Floating Chatbot */}
      <div className="fixed bottom-8 right-8 bg-black w-16 h-16 rounded-full flex justify-center items-center text-white cursor-pointer">
        <span>🤖</span>
      </div>
    </div>
  );
}