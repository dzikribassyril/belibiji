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
  price: number | string; 
  quantity: number;
  imageUrl: string | null;
  description: string | null;
  variety?: { 
    name: string; 
    plantType: string; 
  };
}

export default function Marketplace() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedSeed, setSelectedSeed] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // GANTI INI DENGAN ID SUPPLIER ASLI KAMU
  const MY_SUPPLIER_ID = "isi-id-supplier-kamu-di-sini"; 

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/v1/supply/suppliers/${MY_SUPPLIER_ID}/products`);
        const json = await response.json();
        if (json.data) setProducts(json.data);
      } catch (error) {
        console.error("Gagal mengambil produk:", error);
      } finally {
        setLoading(false);
      }
    };
    if (MY_SUPPLIER_ID !== "isi-id-supplier-kamu-di-sini") fetchProducts();
  }, []);

  // FUNGSI NAVIGASI KE HALAMAN SEARCHBAR
  const handleSearchRedirect = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim() !== "") {
      // Menggunakan relative path agar aman saat dideploy ke domain apapun
      router.push(`/marketplace/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />
      <section 
        className="relative h-96 bg-black/40 bg-cover bg-center flex flex-col justify-center px-5 text-white" 
        style={{ backgroundImage: "url('/asset/seeds.jpg')", backgroundBlendMode: 'multiply' }}
      >
        <h1 className="text-4xl font-extrabold mb-5 max-w-2xl">Jual Beli Benih dan Hasil Panen</h1>
        <button className="w-fit px-8 py-3 bg-gradient-to-r from-yellow-400 to-green-400 text-white text-lg font-bold rounded-lg shadow-lg hover:scale-105 transition">
          Jual Produk
        </button>
      </section>

      <main className="px-5 py-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Produk Tersedia</h2>
          <div className="relative w-full md:w-96">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchRedirect}
              placeholder="Cari benih..."
              className="w-full pl-12 pr-5 py-2 border-2 border-gray-200 rounded-full outline-none focus:border-green-400 transition"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Memuat produk...</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <SeedCard
                key={product.productId}
                title={product.productName}
                subtitle={product.variety?.name || product.category}
                image={product.imageUrl || '/asset/placeholder.jpg'}
                price={`Rp ${product.price.toLocaleString('id-ID')}`}
                onClick={() => setSelectedSeed(product)}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}