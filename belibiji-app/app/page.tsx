"use client"; // Wajib jika menggunakan useState di Next.js App Router
import { useState } from 'react';
import Link from 'next/link';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';

const popularSeeds = [
  { title: 'Tomat Unggul', subtitle: 'Segar, tahan hama, favorit petani', image: '/asset/item(1).jpg', category: 'Sayuran', price: 'Rp 12.000', quantity: '50 paket', description: 'Benih tomat berkualitas tinggi dengan hasil panen melimpah.' },
  { title: 'Cabai Merah', subtitle: 'Pedas maksimal dan tumbuh cepat', image: '/asset/item(2).jpg', category: 'Rempah', price: 'Rp 15.000', quantity: '40 paket', description: 'Cabai merah unggul dengan tingkat kepedasan yang stabil dan warna cerah.' },
  { title: 'Bayam Organik', subtitle: 'Hijau subur, cocok untuk sayur.', image: '/asset/item(3).jpg', category: 'Sayuran', price: 'Rp 10.000', quantity: '60 paket', description: 'Bayam organik sehat, tumbuh cepat, cocok untuk semua musim.' },
];

type SeedItem = (typeof popularSeeds)[number];

export default function MainPage() {
  const [selectedSeed, setSelectedSeed] = useState<SeedItem | null>(null);

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Content (Sama seperti sebelumnya) */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-5 bg-white">
        <h1 className="text-6xl font-black m-0 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent">BeliBiji</h1>
        <p className="text-xl font-bold text-black my-2.5 mx-0">Solusi Benih Unggul dalam Satu Genggaman.</p>
        <Link href="/marketplace">
          <button className="px-10 py-4 text-lg font-bold text-white rounded-full bg-gradient-to-r from-yellow-400 to-green-400 shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-yellow-200 active:scale-95">Mulai Cari Benih</button>
        </Link>
        <p className="mt-4 text-yellow-400 text-sm font-semibold underline cursor-pointer">Bingung memilih benih?</p>
      </section>

      {/* Popular Section with Background */}
      <section className="bg-cover bg-center py-10 px-5 rounded-t-3xl -mt-5" style={{ backgroundImage: "url('/asset/greenhouse-bg.jpg')" }}>
        <div className="bg-white rounded-2xl p-8 min-h-72 shadow-lg">
          <h2 className="text-3xl font-bold text-black mb-5">Benih Populer</h2>

          {/* Grid kartu benih template */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularSeeds.map((seed) => (
              <SeedCard
                key={seed.title}
                title={seed.title}
                subtitle={seed.subtitle}
                image={seed.image}
                onClick={() => setSelectedSeed(seed)}
              />
            ))}
          </div>
        </div>
      </section>

      {selectedSeed && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-green-600">Detail Produk</p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900">{selectedSeed.title}</h3>
              </div>
              <button
                type="button"
                className="text-gray-500 transition hover:text-gray-900"
                onClick={() => setSelectedSeed(null)}
              >
                ✕
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl overflow-hidden bg-gray-100">
                <img src={selectedSeed.image} alt={selectedSeed.title} className="h-44 w-full object-cover" />
              </div>
              <div className="space-y-3">
                <p className="text-sm text-gray-500">{selectedSeed.subtitle}</p>
                <div className="rounded-3xl bg-green-50 p-4">
                  <p className="text-sm text-gray-500">Kategori</p>
                  <p className="font-semibold text-gray-900">{selectedSeed.category}</p>
                </div>
                <div className="rounded-3xl bg-green-50 p-4">
                  <p className="text-sm text-gray-500">Harga</p>
                  <p className="font-semibold text-gray-900">{selectedSeed.price}</p>
                </div>
                <div className="rounded-3xl bg-green-50 p-4">
                  <p className="text-sm text-gray-500">Kuantitas</p>
                  <p className="font-semibold text-gray-900">{selectedSeed.quantity}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 rounded-3xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Deskripsi</p>
              <p className="mt-2 text-gray-800">{selectedSeed.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chatbot Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button className="bg-gradient-to-r from-yellow-400 to-green-400 text-white p-4 rounded-full shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-110 focus:outline-none focus:ring-4 focus:ring-yellow-200 active:scale-95">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
          </svg>
        </button>
      </div>

      <Footer />
    </div>
  );
}