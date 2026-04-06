"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function AboutPage() {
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
          <a href="/marketplace" className="text-gray-800 font-semibold no-underline">Marketplace</a>
          <a href="/donate" className="text-gray-800 font-semibold no-underline">Donasi</a>
          <a href="/about" className="bg-gradient-to-r from-yellow-400 to-green-400 px-4 py-1.5 rounded-full text-white no-underline font-semibold">Tentang Kami</a>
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

      {/* Hero Section */}
      <section className="relative h-[300px] md:h-[450px] w-full flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="/asset/team-hands.jpg" // Ganti dengan path gambar tangan melingkar kamu
            alt="Team Collaboration"
            fill
            className="object-cover brightness-[0.4]"
            priority
          />
        </div>

        {/* Hero Text */}
        <h1 className="relative z-10 text-white text-5xl md:text-7xl font-bold tracking-wide">
          Tentang <span className="text-[#e2f458]">Kami</span>
        </h1>
      </section>

      {/* Content Section */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <p className="text-lg md:text-xl leading-relaxed font-semibold text-gray-800">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod 
          tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim 
          veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex 
          ea commodo consequat. Duis aute irure dolor in reprehenderit in 
          voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        </p>
        
        {/* Dekorasi Garis bawah biru seperti di gambar (opsional jika itu bagian dari desain) */}
        <div className="mt-8 space-y-1">
            <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
            <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
            <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
        </div>
      </section>

      {/* Floating Chatbot Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button className="bg-black text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}