"use client";

import Image from "next/image";
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';

export default function AboutPage() {
  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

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