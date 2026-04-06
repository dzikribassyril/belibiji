"use client";

import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';

export default function Marketplace() {
  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Banner */}
      <section className="relative h-96 bg-gradient-to-r from-black/40 to-black/40 bg-cover bg-center flex flex-col justify-center px-5 text-white" style={{ backgroundImage: "url('/asset/seeds.jpg')" }}>
        <h1 className="text-4xl mb-5 max-w-2xl">Jual Beli Benih dan Hasil Panen</h1>
        <button className="w-fit px-8 py-3 bg-gradient-to-r from-yellow-400 to-green-400 text-white text-lg font-bold rounded-lg shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-yellow-200 active:scale-95">Jual Produk</button>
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

      <Footer />
    </div>
  );
}