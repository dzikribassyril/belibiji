"use client";

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col font-sans transition-colors">
      <Header />

      <main className="flex-grow flex items-center justify-center px-5 py-20">
        <div className="max-w-2xl w-full text-center">
          {/* 404 Icon */}
          <div className="text-9xl font-bold text-transparent bg-gradient-to-r from-yellow-400 to-green-500 bg-clip-text mb-6">
            404
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-3">
            Halaman Tidak Ditemukan
          </h1>

          {/* Description */}
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan. Mari kembali ke halaman utama.
          </p>

          {/* Illustration */}
          <div className="mb-10">
            <div className="text-6xl">🌱</div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push('/')}
              className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-green-500 text-white font-bold rounded-lg hover:brightness-110 transition shadow-md"
            >
              Kembali ke Beranda
            </button>
            <button
              onClick={() => router.back()}
              className="px-8 py-4 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition"
            >
              Kembali
            </button>
          </div>

          {/* Helpful Links */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
            <p className="text-gray-600 dark:text-gray-400 mb-6">Atau kunjungi halaman lain:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Link href="/" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                🏠 Beranda
              </Link>
              <Link href="/marketplace" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                🛒 Marketplace
              </Link>
              <Link href="/campaign" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                ♻️ Kampanye
              </Link>
              <Link href="/order/order-history" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                📦 Pesanan
              </Link>
              <Link href="/donation-history" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                ❤️ Donasi
              </Link>
              <Link href="/about" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold">
                ℹ️ Tentang
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
