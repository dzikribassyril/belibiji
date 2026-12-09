"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import SeedCard from '@/app/components/SeedCard';
import type { ProductCertification } from '@/lib/certification';
import { motion } from 'framer-motion';

interface Product {
  certification?: ProductCertification | null;
  status: string;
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
          const visible = json.data.filter((product: Product) => ['ready', 'out_of_stock'].includes(product.status));
          setProducts(visible);
          setTotal(visible.length);
        } else if (Array.isArray(json)) {
          const visible = json.filter((product: Product) => ['ready', 'out_of_stock'].includes(product.status));
          setProducts(visible);
          setTotal(visible.length);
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
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen flex flex-col font-sans transition-colors">
      <Header />
      
      {/* Search Bar */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-700/80 p-4 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => router.push('/marketplace')} 
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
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
              className="w-full pl-12 pr-10 py-2.5 border-2 border-green-400 dark:border-green-600 rounded-full outline-none focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30 transition text-gray-900 dark:text-white bg-white dark:bg-gray-700 placeholder:text-gray-400 dark:placeholder:text-gray-400 shadow-sm"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 dark:text-green-400 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
            {newSearch && (
              <button
                type="button"
                onClick={() => setNewSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-full p-1 transition"
                title="Hapus input"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
      
      <main className="px-5 py-10 max-w-7xl mx-auto w-full flex-grow">
        <motion.div 
        key={query + category}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}  

        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="mb-8 flex flex-wrap gap-2 items-center"

        >
          <span className="text-sm text-gray-500 dark:text-gray-400">Kategori:</span>
          <button
            onClick={() => router.push(`/marketplace/search?q=${encodeURIComponent(query)}&category=all`)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              category === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => router.push(`/marketplace/search?q=${encodeURIComponent(query)}&category=grain`)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              category === 'grain'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
            }`}
          >
            Padi & Jagung
          </button>
          <button
            onClick={() => router.push(`/marketplace/search?q=${encodeURIComponent(query)}&category=vegetable`)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              category === 'vegetable'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
            }`}
          >
            Sayuran
          </button>
          <button
            onClick={() => router.push(`/marketplace/search?q=${encodeURIComponent(query)}&category=fruit`)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              category === 'fruit'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
            }`}
          >
            Buah-buahan
          </button>
          <button
            onClick={() => router.push(`/marketplace/search?q=${encodeURIComponent(query)}&category=herb`)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              category === 'herb'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
            }`}
          >
            Rempah & Herbal
          </button>
        </motion.div>

        {query ? (
          <>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Hasil pencarian untuk: <span className="font-bold">{query}</span> ({total} produk)
            </h2>
            
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block">
                  <div className="w-12 h-12 border-4 border-green-200 dark:border-green-900/50 border-t-green-500 dark:border-t-green-400 rounded-full animate-spin"></div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium mt-4">Mencari benih...</p>
                </div>
              </div>
            ) : products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {products.map((product) => (
                  <SeedCard
                    certification={product.certification}
                    key={product.productId}
                    productId={product.productId}
                    title={product.productName}
                    subtitle={product.variety?.name || product.category}
                    image={product.imageUrl ?? '/asset/placeholder.jpg'}
                    priceNumber={typeof product.price === 'number' ? product.price : parseInt(String(product.price))}
                    price={`Rp ${(typeof product.price === 'number' ? product.price : parseInt(String(product.price))).toLocaleString('id-ID')}`}
                    category={product.category}
                    onClick={() => router.push(`/marketplace/${product.productId}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700 shadow-sm max-w-lg mx-auto transition-colors">
                <div className="text-5xl mb-4">🌱</div>
                <p className="text-gray-800 dark:text-white text-lg font-bold">Benih &ldquo;{query}&rdquo; tidak ditemukan</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Coba cari dengan kata kunci lain atau pilih dari marketplace</p>
                <button
                  onClick={() => router.push('/marketplace')}
                  className="mt-6 px-6 py-2.5 bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white rounded-full font-bold shadow-md transition cursor-pointer"
                >
                  Kembali ke Marketplace
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 px-6 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm max-w-lg mx-auto my-8 transition-colors">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mau cari benih apa hari ini?</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Gunakan kotak pencarian di atas untuk menemukan produk yang kamu inginkan</p>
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
      <div className="bg-green-50 dark:bg-gray-900 min-h-screen flex items-center justify-center transition-colors">
        <div className="text-center">
          <div className="inline-block">
            <div className="w-12 h-12 border-4 border-green-200 dark:border-green-900/50 border-t-green-500 dark:border-t-green-400 rounded-full animate-spin"></div>
            <p className="text-gray-500 dark:text-gray-400 font-medium mt-4">Memuat halaman pencarian...</p>
          </div>
        </div>
      </div>
    }>
      <SearchResultContent />
    </Suspense>
  );
}
