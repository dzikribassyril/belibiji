"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';

interface Product {
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
  variety?: {
    name: string;
    plantType: string;
  };
}

export default function MainPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedSeed, setSelectedSeed] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // REMINDER: Update this with your actual ID from your database
  const MY_SUPPLIER_ID = "isi-id-supplier-kamu-di-sini"; 

  useEffect(() => {
    const fetchPopularSeeds = async () => {
      // Prevent fetching if the ID is just a placeholder
      if (MY_SUPPLIER_ID === "isi-id-supplier-kamu-di-sini") {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/api/v1/supply/suppliers/${MY_SUPPLIER_ID}/products`);
        const json = await response.json();
        
        if (json.data) {
          setProducts(json.data.slice(0, 3));
        }
      } catch (error) {
        console.error("Gagal mengambil data produk populer:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularSeeds();
  }, []);

  const handleAddToCart = () => {
    if (selectedSeed) {
      alert(`${selectedSeed.productName} telah ditambahkan ke keranjang!`);
      setSelectedSeed(null);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      <section className="flex flex-col items-center justify-center text-center py-20 px-5 bg-white">
        <h1 className="text-6xl font-black m-0 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent italic">BeliBiji</h1>
        <p className="text-xl font-bold text-black my-2.5 mx-0">Solusi Benih Unggul dalam Satu Genggaman.</p>
        <button 
          onClick={() => router.push('/marketplace')}
          className="px-10 py-4 text-lg font-bold text-white rounded-full bg-gradient-to-r from-yellow-400 to-green-400 shadow-lg transition duration-200 hover:scale-105 active:scale-95"
        >
          Mulai Cari Benih
        </button>
      </section>

      <section className="bg-cover bg-center py-10 px-5 rounded-t-3xl -mt-5" style={{ backgroundImage: "url('/asset/greenhouse-bg.jpg')" }}>
        <div className="bg-white rounded-2xl p-8 shadow-lg max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-800">Benih Populer</h2>
            <button 
              onClick={() => router.push('/marketplace')}
              className="text-green-600 font-bold hover:underline text-sm"
            >
              Lihat Semua →
            </button>
          </div>

          {loading ? (
            <div className="text-center py-10 text-gray-400 italic">Memuat benih unggul...</div>
          ) : products.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((seed) => (
                <SeedCard
                  key={seed.productId}
                  title={seed.productName}
                  subtitle={seed.variety?.name || seed.category}
                  image={seed.imageUrl || '/asset/placeholder.jpg'}
                  price={`Rp ${seed.price.toLocaleString('id-ID')}`}
                  onClick={() => setSelectedSeed(seed)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              Belum ada produk yang tersedia saat ini.
            </div>
          )}
        </div>
      </section>

      {/* Modal Detail Produk */}
      {selectedSeed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl h-full max-h-[85vh] flex flex-col rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 flex-shrink-0 mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-green-600 font-bold">Detail Produk</p>
                <h3 className="mt-1 text-2xl font-black text-gray-900">{selectedSeed.productName}</h3>
              </div>
              <button onClick={() => setSelectedSeed(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-red-100 transition">✕</button>
            </div>
      
            <div className="grid gap-4 sm:grid-cols-2 flex-shrink-0">
              <div className="rounded-2xl overflow-hidden bg-gray-100 h-44 border">
                <img src={selectedSeed.imageUrl || '/asset/placeholder.jpg'} alt={selectedSeed.productName} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-2">
                <div className="rounded-xl bg-green-50 p-3 border border-green-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Kategori</p>
                  <p className="font-bold text-gray-900">{selectedSeed.category}</p>
                </div>
                <div className="rounded-xl bg-yellow-50 p-3 border border-yellow-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Harga</p>
                  <p className="font-bold text-yellow-700">Rp {selectedSeed.price.toLocaleString('id-ID')}</p>
                </div>
              </div>
            </div>
      
            <div className="mt-6 rounded-2xl bg-gray-50 p-4 border border-gray-200 flex flex-col flex-grow min-h-0">
              <p className="text-xs font-bold text-gray-400 uppercase mb-2">Deskripsi Produk</p>
              <div className="overflow-y-auto pr-2 text-sm text-gray-700 leading-relaxed">
                {selectedSeed.description}
              </div>
            </div>
      
            <div className="mt-6 pt-4 border-t flex flex-col gap-3 flex-shrink-0">
              <button onClick={handleAddToCart} className="w-full rounded-xl bg-yellow-400 py-3 text-sm font-bold text-white transition hover:bg-yellow-500 shadow-md">+ Tambah ke Keranjang</button>
              <button onClick={() => router.push('/checkout')} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white transition hover:bg-green-700 shadow-md">Beli Sekarang</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}