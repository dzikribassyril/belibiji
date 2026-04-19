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
  imageUrl: string;
  description: string;
  variety?: { name: string };
}

function SearchResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || ""; 
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [newSearch, setNewSearch] = useState(query);

  const MY_SUPPLIER_ID = "isi-id-supplier-kamu-di-sini";

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:5000/api/v1/supply/suppliers/${MY_SUPPLIER_ID}/products`);
        const json = await response.json();
        if (json.data) {
          const filtered = json.data.filter((p: Product) => 
            p.productName.toLowerCase().includes(query.toLowerCase())
          );
          setProducts(filtered);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [query]);

  const handleSearchAgain = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSearch.trim() !== "") {
      router.push(`/marketplace/search?q=${encodeURIComponent(newSearch)}`);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen flex flex-col">
      <Header />
      <div className="sticky top-0 z-30 bg-white border-b p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button onClick={() => router.push('/marketplace')} className="text-gray-400 hover:text-green-600 transition">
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
              placeholder="Cari benih lain..."
              className="w-full pl-12 pr-5 py-2 border-2 border-green-400 rounded-full outline-none focus:ring-4 focus:ring-green-50 transition"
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
            <h2 className="text-2xl font-bold text-gray-800 mb-8">Hasil pencarian: <span className="text-green-600">"{query}"</span></h2>
            {loading ? (
              <div className="text-center py-20 text-gray-500 font-medium">Mencari benih...</div>
            ) : products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {products.map((p) => (
                  <SeedCard key={p.productId} title={p.productName} subtitle={p.category} image={p.imageUrl || '/asset/placeholder.jpg'} price={`Rp ${p.price.toLocaleString('id-ID')}`} onClick={() => router.push(`/marketplace/${p.productId}`)} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-lg italic">Benih "{query}" tidak ditemukan.</p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-32">
             <h2 className="text-xl font-bold text-gray-800">Mau cari benih apa hari ini?</h2>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">Loading...</div>}>
      <SearchResultContent />
    </Suspense>
  );
}