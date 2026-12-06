"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';
import PopularProductCard from '@/app/components/PopularProductCard';
import RecommendationForm from '@/app/components/RecommendationForm';
import { getToken } from '@/lib/api/auth';
import { CATEGORY_MAP } from '@/lib/categories';
import FadeIn from '@/app/components/FadeIn';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProductCertification } from '@/lib/certification';

const SEED_CATEGORIES = ['grain', 'vegetable', 'fruit', 'herb', 'flower', 'other'];

interface Product {
  certification?: ProductCertification | null;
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

interface PopularProduct {
  certification?: ProductCertification | null;
  productId: string;
  productName: string;
  category: string;
  price: number;
  imageUrl: string | null;
  totalBought?: number;
  avgRating?: number;
  reviewCount?: number;
}

interface Recommendation extends PopularProduct {
  score: number;
  reason: string;
}

// FIX 1: Define static seed data so marketplaceSeeds is not undefined
const marketplaceSeeds = [
  {
    productId: "static-1",
    productName: "Benih Padi Premium",
    category: "Padi",
    price: "Rp 25.000",
    quantity: 100,
    imageUrl: "/asset/seeds.jpg",
    description: "Benih padi unggul dengan produktivitas tinggi dan tahan hama.",
    variety: { name: "IR64", plantType: "Padi" },
  },
  {
    productId: "static-2",
    productName: "Benih Jagung Hibrida",
    category: "Jagung",
    price: "Rp 40.000",
    quantity: 50,
    imageUrl: "/asset/seeds.jpg",
    description: "Jagung hibrida cocok untuk lahan kering maupun irigasi.",
    variety: { name: "Pioneer 21", plantType: "Jagung" },
  },
  {
    productId: "static-3",
    productName: "Benih Cabai Merah",
    category: "Sayuran",
    price: "Rp 15.000",
    quantity: 200,
    imageUrl: "/asset/seeds.jpg",
    description: "Cabai merah keriting dengan tingkat kepedasan tinggi.",
    variety: { name: "TM 999", plantType: "Cabai" },
  },
  {
    productId: "static-4",
    productName: "Benih Tomat",
    category: "Sayuran",
    price: "Rp 20.000",
    quantity: 150,
    imageUrl: "/asset/seeds.jpg",
    description: "Tomat buah besar, cocok untuk konsumsi segar dan industri.",
    variety: { name: "Servo F1", plantType: "Tomat" },
  },
];

export default function Marketplace() {
  const [products, setProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<PopularProduct[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recommendationStatus, setRecommendationStatus] = useState<'idle' | 'empty' | 'error'>('idle');
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationModel, setRecommendationModel] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [popularLoading, setPopularLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [supplierStatus, setSupplierStatus] = useState<'none' | 'pending' | 'verified' | 'rejected'>('none');
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const router = useRouter();
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchProductsAndStatus = async () => {
      try {
        const token = getToken();

        // Fetch Supplier Status
        if (token) {
          try {
            const suppRes = await fetch(`${apiBaseUrl}/api/v1/supply/suppliers/me`, {
              headers: { Authorization: `Bearer ${token}` },
              cache: 'no-store'
            });
            if (suppRes.ok) {
              const suppJson = await suppRes.json();
              if (suppJson.data) {
                setSupplierStatus(suppJson.data.verificationStatus);
              }
            } else if (suppRes.status === 404) {
              setSupplierStatus('none');
            }
          } catch (e) {
            console.error("Gagal mengambil status supplier:", e);
          } finally {
            setIsLoadingStatus(false);
          }
        } else {
          setIsLoadingStatus(false);
        }

        // Fetch Products
        const endpoint = `${apiBaseUrl}/api/v1/product`;        
        const response = await fetch(endpoint);
        const json = await response.json();
        
        if (json.data) {
          const validProducts = json.data.filter((p: any) => p.status === 'ready' || p.status === 'out_of_stock');
          setProducts(validProducts);
        } else if (Array.isArray(json)) {
          const validProducts = json.filter((p: any) => p.status === 'ready' || p.status === 'out_of_stock');
          setProducts(validProducts);
        } else {
          console.warn('⚠️ Unexpected response format:', json);
        }
      } catch (error) {
        console.error("❌ Gagal mengambil produk:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsAndStatus();
    
  }, [apiBaseUrl]);

  useEffect(() => {
    const fetchPopularProducts = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/product/popular?minRating=4&limit=8&offset=0`);
        const json = await response.json();

        if (json.data && Array.isArray(json.data)) {
          const normalized = json.data.map((item: any) => ({
            productId: item.productId,
            certification: item.certification ?? null,
            productName: item.productName,
            category: item.category,
            price: Number(item.price) || 0,
            imageUrl: item.imageUrl ?? null,
            totalBought: typeof item.totalBought === 'number' ? item.totalBought : Number(item.totalBought),
            avgRating: typeof item.avgRating === 'number' ? item.avgRating : Number(item.avgRating),
            reviewCount: typeof item.reviewCount === 'number' ? item.reviewCount : Number(item.reviewCount),
          }));

          setPopularProducts(normalized);
        }
      } catch (error) {
        console.error('❌ Gagal mengambil produk populer:', error);
      } finally {
        setPopularLoading(false);
      }
    };

    fetchPopularProducts();
  }, [apiBaseUrl]);

  const handleSellProduct = () => {
    const token = getToken();
    if (!token) {
      router.push('/auth/login');
      return;
    }
    
    if (supplierStatus === 'none') {
      router.push('/supplier/supplier-data');
    } else if (supplierStatus === 'verified') {
      router.push('/supplier/supply-data');
    }
  };

  const findAgronomicRecommendations = async (values: { temperature: number; rainfall: number; altitude: number; soilPh: number; category?: string }) => {
    setRecommendationStatus('idle');
    setRecommendationLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/recommendations/agronomic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || 'Gagal mencari rekomendasi');
      if (!Array.isArray(json.data)) throw new Error('Respons rekomendasi tidak valid');
      setRecommendations(json.data);
      if (json.data.length === 0) setRecommendationStatus('empty');
      setRecommendationModel(json.model || null);
    } catch (error) {
      console.error('Gagal mengambil rekomendasi agrikultur:', error);
      setRecommendationStatus('error');
      setRecommendations([]);
      setRecommendationModel(null);
    } finally {
      setRecommendationLoading(false);
    }
  };

  const getButtonProps = () => {
    if (isLoadingStatus) {
      return { text: "Memeriksa Status ⏳", disabled: true, cls: "from-gray-300 to-gray-400 cursor-wait opacity-70" };
    }
    
    switch (supplierStatus) {
      case 'verified':
        return { text: "Ajukan Produk Baru ＋", disabled: false, cls: "from-green-500 to-green-600 focus:ring-green-300" };
      case 'pending':
        return { text: "Pendaftaran Diproses ⏳", disabled: true, cls: "from-gray-400 to-gray-500 cursor-not-allowed opacity-80" };
      case 'rejected':
        return { text: "Pendaftaran Ditolak ❌", disabled: true, cls: "from-red-400 to-red-500 cursor-not-allowed opacity-80" };
      case 'none':
      default:
        return { text: "Daftar Jadi Supplier", disabled: false, cls: "from-yellow-400 to-green-400 focus:ring-yellow-200" };
    }
  };
  const btnProps = getButtonProps();

  // FIX 4: Wire up search — redirect on Enter
  const handleSearchRedirect = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim() !== "") {
      router.push(`/marketplace/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  // Merge static seeds + API products; show static when API not configured
  const displayProducts: Product[] =
    products.length > 0
      ? products
      : marketplaceSeeds;

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/marketplace.png')",
        }}
      >
        <FadeIn direction="up" delay={0.1}>
          <h1 className="text-4xl md:text-6xl mb-5 max-w-6xl font-black">
            Jual Beli Benih dan Hasil Panen
          </h1>
        </FadeIn>
        <FadeIn direction="up" delay={0.3}>
          <button
            onClick={handleSellProduct}
            disabled={btnProps.disabled}
            className={`mt-10 w-fit px-8 py-3 bg-gradient-to-r text-white text-lg font-bold rounded-lg shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 active:scale-95 ${btnProps.disabled ? '!scale-100' : ''} ${btnProps.cls}`}
          >
            {btnProps.text}
          </button>
        </FadeIn>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10 max-w-7xl mx-auto">
        {/* Popular Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-wide mb-6">Populer</h2>
          {popularLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm animate-pulse">
                  <div className="h-48 w-full rounded-2xl bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
                  <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-6 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          ) : popularProducts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popularProducts.slice(0, 4).map((seed, index) => (
                <FadeIn key={seed.productId} direction="up" delay={0.1 * index}>
                  <PopularProductCard
                    certification={seed.certification}
                    title={seed.productName}
                    subtitle={CATEGORY_MAP[seed.category] || seed.category}
                    image={seed.imageUrl ?? '/asset/placeholder.jpg'}
                    price={`Rp ${seed.price.toLocaleString('id-ID')}`}
                    avgRating={seed.avgRating}
                    reviewCount={seed.reviewCount}
                    totalBought={seed.totalBought}
                    onClick={() => router.push(`/marketplace/${seed.productId}`)}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
              <p className="font-semibold text-lg">Belum ada produk populer saat ini.</p>
              <p className="text-sm mt-1">Produk dengan penjualan tertinggi akan muncul di sini.</p>
            </div>
          )}
        </div>

        <section className="mb-12 rounded-3xl bg-white dark:bg-gray-800 p-6 md:p-8 shadow-sm border border-green-100 dark:border-gray-700">
          <div className="mb-5">
            <p className="text-sm font-bold uppercase tracking-widest text-green-600 dark:text-green-400">Rekomendasi berbasis lahan</p>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Temukan benih yang cocok</h2>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Masukkan kondisi lahan untuk mendapatkan urutan produk berdasarkan kecocokan iklim dan tanah.</p>
          </div>
          <RecommendationForm onSubmit={findAgronomicRecommendations} loading={recommendationLoading} />
          {recommendationStatus === 'error' && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">Gagal memuat rekomendasi. Tekan Cari rekomendasi untuk mencoba lagi.</p>}
          {recommendationStatus === 'empty' && <p role="status" className="mt-3 text-sm text-gray-600 dark:text-gray-300">Belum ada produk yang cocok dengan kondisi ini.</p>}
          {recommendationModel && <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{recommendationModel === 'rules-fallback' ? 'Skor aturan digunakan sementara layanan model tidak tersedia.' : `Diperingkat oleh model ML: ${recommendationModel}.`}</p>}
          {recommendations.length > 0 && <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.slice(0, 4).map((seed) => <PopularProductCard certification={seed.certification} key={seed.productId} title={seed.productName} subtitle={`${CATEGORY_MAP[seed.category] || seed.category} · kecocokan ${seed.score}%`} image={seed.imageUrl ?? '/asset/placeholder.jpg'} price={`Rp ${seed.price.toLocaleString('id-ID')}`} onClick={() => router.push(`/marketplace/${seed.productId}`)} />)}
          </div>}
        </section>

        {/* Semua Produk Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-wide">Semua Produk</h2>
          
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Cari benih, varietas, atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchRedirect}
              className="w-full pl-11 pr-10 py-2.5 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-full outline-none text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900 transition-all shadow-xs"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full p-1 transition"
                title="Hapus pencarian"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-2.5 rounded-full font-bold whitespace-nowrap transition-all shadow-sm ${
              selectedCategory === 'all'
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
            }`}
          >
            Semua Produk
          </button>
          {SEED_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2.5 rounded-full font-bold whitespace-nowrap transition-all shadow-sm ${
                selectedCategory === category
                  ? 'bg-green-500 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
              }`}
            >
              {CATEGORY_MAP[category] || category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <motion.div layout className="mt-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm animate-pulse">
                    <div className="h-52 w-full rounded-2xl bg-gray-200 dark:bg-gray-700 mb-4" />
                    <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
                    <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                    <div className="h-6 w-1/3 rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                    <div className="h-9 w-full rounded-xl bg-gray-200 dark:bg-gray-700" />
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div 
                key={selectedCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
              >
                {displayProducts
                  .filter(p => {
                    const matchCat =
                      selectedCategory === 'all' ||
                      p.category === selectedCategory ||
                      (selectedCategory === 'grain' && (p.category === 'Padi' || p.category === 'Jagung')) ||
                      (selectedCategory === 'vegetable' && p.category === 'Sayuran');
                    const q = searchTerm.trim().toLowerCase();
                    const matchQuery =
                      !q ||
                      p.productName.toLowerCase().includes(q) ||
                      (p.variety?.name || '').toLowerCase().includes(q) ||
                      (CATEGORY_MAP[p.category] || p.category).toLowerCase().includes(q);
                    return matchCat && matchQuery;
                  })
                  .map((product) => (
                  <SeedCard
                    certification={product.certification}
                    key={product.productId}
                    productId={product.productId}
                    title={product.productName}
                    subtitle={product.variety?.name || CATEGORY_MAP[product.category] || product.category}
                    image={product.imageUrl ?? '/asset/placeholder.jpg'}
                    priceNumber={typeof product.price === 'number' ? product.price : parseInt(String(product.price).replace(/[^0-9]/g, ''))}
                    price={
                      typeof product.price === 'number'
                        ? `Rp ${product.price.toLocaleString('id-ID')}`
                        : product.price
                    }
                    category={product.category}
                    onClick={() => router.push(`/marketplace/${product.productId}`)}
                  />
                ))}
                
                {displayProducts.filter(p => {
                    const matchCat =
                      selectedCategory === 'all' ||
                      p.category === selectedCategory ||
                      (selectedCategory === 'grain' && (p.category === 'Padi' || p.category === 'Jagung')) ||
                      (selectedCategory === 'vegetable' && p.category === 'Sayuran');
                    const q = searchTerm.trim().toLowerCase();
                    const matchQuery =
                      !q ||
                      p.productName.toLowerCase().includes(q) ||
                      (p.variety?.name || '').toLowerCase().includes(q) ||
                      (CATEGORY_MAP[p.category] || p.category).toLowerCase().includes(q);
                    return matchCat && matchQuery;
                }).length === 0 && (
                   <div className="col-span-full text-center py-16 text-gray-500 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700">
                     Belum ada produk yang cocok {searchTerm ? `dengan "${searchTerm}" ` : ''}di kategori {selectedCategory === 'all' ? 'ini' : CATEGORY_MAP[selectedCategory] || selectedCategory}.
                   </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
