"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import SeedCard from '@/app/components/SeedCard';

interface Product {
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
  variety?: { name: string };
}

function SearchResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || "";
  const category = searchParams.get('category') || "";
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [newSearch, setNewSearch] = useState(query);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
        
        // Build query params
        const params = new URLSearchParams();
        params.append('search', query);
        if (category) params.append('category', category);
        
        const response = await fetch(
          `${apiUrl}/api/v1/product?${params.toString()}`
        );
        const json = await response.json();
        
        if (json.data) {
          setProducts(json.data);
          setTotal(json.total || json.data.length);
        } else if (Array.isArray(json)) {
          setProducts(json);
          setTotal(json.length);
        }
      } catch (error) {
        console.error("Error:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [query, category]);

  const handleSearchAgain = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSearch.trim() !== "") {
      router.push(`/marketplace/search?q=${encodeURIComponent(newSearch)}`);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen flex flex-col">
      <Header />
      
      {/* Search Bar */}
      <div className="sticky top-0 z-30 bg-white border-b p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => router.push('/marketplace')} 
            className="text-gray-400 hover:text-green-600 transition"
            title="Kembali ke Marketplace"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </button>
          <div className="relative flex-grow">
            <input 
              type="text" 
              value={newSearch}
              onChange={(e) => setNewSearch(e.target.value)}
              onKeyDown={handleSearchAgain}
              placeholder="Cari benih, sayuran, atau hasil panen..."
              className="w-full pl-12 pr-5 py-2 border-2 border-green-400 rounded-full outline-none focus:ring-4 focus:ring-green-50 transition text-gray-900"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <main className="px-5 py-10 max-w-7xl mx-auto w-full flex-grow">
        {query ? (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800">
                Hasil pencarian: <span className="text-green-600">"{query}"</span>
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                {loading ? 'Mencari...' : `Ditemukan ${total} produk`}
              </p>
            </div>
            
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block">
                  <div className="w-12 h-12 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
                  <p className="text-gray-500 font-medium mt-4">Mencari benih...</p>
                </div>
              </div>
            ) : products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {products.map((product) => (
                  <SeedCard
                    key={product.productId}
                    productId={product.productId}
                    title={product.productName}
                    subtitle={product.variety?.name || product.category}
                    image={product.imageUrl || '/asset/placeholder.jpg'}
                    priceNumber={typeof product.price === 'number' ? product.price : parseInt(String(product.price))}
                    price={`Rp ${(typeof product.price === 'number' ? product.price : parseInt(String(product.price))).toLocaleString('id-ID')}`}
                    category={product.category}
                    onClick={() => router.push(`/marketplace/${product.productId}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="text-5xl mb-4">🌱</div>
                <p className="text-gray-600 text-lg font-medium">Benih "{query}" tidak ditemukan</p>
                <p className="text-gray-400 text-sm mt-2">Coba cari dengan kata kunci lain</p>
                <button
                  onClick={() => router.push('/marketplace')}
                  className="mt-6 px-6 py-2 bg-green-500 text-white rounded-full font-semibold hover:bg-green-600 transition"
                >
                  Kembali ke Marketplace
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-32">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-800">Mau cari benih apa hari ini?</h2>
            <p className="text-gray-500 mt-2">Gunakan kotak pencarian di atas untuk menemukan produk yang kamu inginkan</p>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="bg-green-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block">
            <div className="w-12 h-12 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium mt-4">Memuat halaman pencarian...</p>
          </div>
        </div>
      </div>
    }>
      <SearchResultContent />
    </Suspense>
  );
}