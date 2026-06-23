"use client";

import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import FadeIn from '@/app/components/FadeIn';

export default function AboutPage() {
  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center items-center text-center px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/about-us.png')",
        }}
      >
        <FadeIn direction="up" delay={0.1}>
          <h1 className="text-5xl md:text-6xl mb-5 max-w-6xl font-black">
            Tentang <span className="text-yellow-400">Kami</span>
          </h1>
        </FadeIn>
        <FadeIn direction="up" delay={0.3}>
          <p className="text-lg md:text-xl max-w-2xl mx-auto">
            Platform e-commerce agrikultur yang menghubungkan petani dan penyedia benih berkualitas
          </p>
        </FadeIn>
      </section>

      {/* Content Section */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <FadeIn direction="up">
          <p className="text-lg md:text-xl leading-relaxed font-semibold text-gray-800 dark:text-gray-200">
            BeliBiji adalah platform e-commerce agrikultur modern yang lahir dari sebuah misi sederhana: menghubungkan para petani dan penyedia benih berkualitas dengan para pembudidaya. Kami percaya bahwa hasil panen yang luar biasa selalu dimulai dari satu benih yang baik dan rasa saling percaya antara produsen dan pembeli.
          </p>
        </FadeIn>

        {/* Dekorasi Garis bawah biru seperti di gambar (opsional jika itu bagian dari desain) */}
        <div className="mt-8 space-y-1">
          <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
          <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
          <div className="h-[2px] w-full bg-blue-500 opacity-20"></div>
        </div>
      </section>



      <Footer />
    </div>
  );
}