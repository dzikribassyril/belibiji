"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/api/auth';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';

const marketplaceSeeds = [
  { title: 'Jagung Manis', subtitle: 'Padat, manis, dan mudah ditanam', image: '/asset/item(1).jpg', category: 'Sayuran', price: 'Rp 18.000', quantity: '35 paket', description: 'Benih jagung manis yang cocok untuk cuaca tropis dan panen cepat.' },
  { title: 'Wortel Segar', subtitle: 'Akar kerenyahan maksimal', image: '/asset/item(2).jpg', category: 'Sayuran', price: 'Rp 14.000', quantity: '25 paket', description: 'Wortel kualitas baik dengan tekstur renyah dan warna oranye cerah.' },
  { title: 'Kangkung Hibrida', subtitle: 'Cepat panen dan penuh nutrisi', image: '/asset/item(3).jpg', category: 'Sayuran', price: 'Rp 9.000', quantity: '50 paket', description: 'Kangkung hibrida untuk sayur segar, tahan lama, dan mudah dirawat.' },
  { title: 'Bawang Merah', subtitle: 'Aroma kuat, hasil melimpah', image: '/asset/item(4).jpg', category: 'Bumbu', price: 'Rp 22.000', quantity: '20 paket', description: 'Bawang merah unggulan dengan hasil luas dan cita rasa otentik.' },
];

type SeedItem = (typeof marketplaceSeeds)[number];

export default function Marketplace() {
  const [selectedSeed, setSelectedSeed] = useState<SeedItem | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginMessage, setShowLoginMessage] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    setIsLoggedIn(!!token);
  }, []);

  const handleSellProduct = () => {
    if (!isLoggedIn) {
      setShowLoginMessage(true);
    } else {
      router.push('/supplier/supplier-data');
    }
  };

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Banner */}
      <section className="relative h-96 bg-gradient-to-r from-black/40 to-black/40 bg-cover bg-center flex flex-col justify-center px-5 text-white" style={{ backgroundImage: "url('/asset/seeds.jpg')" }}>
        <h1 className="text-6xl mb-5 max-w-6xl font-black">Jual Beli Benih dan Hasil Panen</h1>
        <button
          onClick={handleSellProduct}
          className="mt-10 w-fit px-8 py-3 bg-gradient-to-r from-yellow-400 to-green-400 text-white text-lg font-bold rounded-lg shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-yellow-200 active:scale-95 cursor-pointer"
        >
          Jual Produk
        </button>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-black">Populer</h2>
          <input
            type="text"
            placeholder="Cari di sini..."
            className="w-96 px-5 py-2 border-2 border-gray-300 rounded-full outline-none text-black placeholder:text-black"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {marketplaceSeeds.map((seed) => (
            <SeedCard
              key={seed.title}
              title={seed.title}
              subtitle={seed.subtitle}
              image={seed.image}
              onClick={() => setSelectedSeed(seed)}
            />
          ))}
        </div>
      </main>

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

      {/* Login Message Modal */}
      {showLoginMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-600">Informasi</p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900"> Login Untuk Melanjutkan</h3>
              </div>
              <button
                type="button"
                className="text-gray-500 transition hover:text-gray-900"
                onClick={() => setShowLoginMessage(false)}
              >
                ✕
              </button>
            </div>
            <p className="mt-4 text-gray-700"> Login untuk mulai menjual produk Anda.</p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowLoginMessage(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-gray-200 text-gray-900 font-semibold transition hover:bg-gray-300"
              >
                Tutup
              </button>
              <Link href="/auth/login" className="flex-1">
                <button
                  type="button"
                  className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-400 to-green-400 text-white font-semibold transition hover:shadow-lg"
                >
                  Login
                </button>
              </Link>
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