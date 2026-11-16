"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';
import PopularProductCard from '@/app/components/PopularProductCard';
import CampaignCard from '@/app/components/CampaignCard';
import { addToCart } from '@/lib/cartCookie';
import { getToken } from '@/lib/api/auth';
import FadeIn from '@/app/components/FadeIn';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProductCertification } from '@/lib/certification';

interface Product {
  certification?: ProductCertification | null;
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

interface PopularProduct {
  certification?: ProductCertification | null;
  productId: string;
  productName: string;
  category: string;
  price: number;
  imageUrl: string;
  totalBought?: number;
  avgRating?: number;
  reviewCount?: number;
}

interface Recommendation extends PopularProduct {
  score: number;
  reason: string;
}

interface Campaign {
  campaignId: string;
  title: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  image_url?: string;
  category?: string;
}

const SEED_CATEGORIES = ['grain', 'herb', 'vegetable', 'fruit', 'flower', 'other'];

const CATEGORY_MAP: Record<string, string> = {
  grain: 'Biji-bijian',
  herb: 'Herbal',
  vegetable: 'Sayuran',
  fruit: 'Buah',
  flower: 'Bunga',
  other: 'Lainnya'
};

const FEATURES = [
  {
    icon: '01',
    title: 'Benih Berkualitas Tinggi',
    description: 'Informasi produk dan dokumen sertifikat benih yang dicantumkan supplier'
  },
  {
    icon: '02',
    title: 'Terpercaya oleh Petani',
    description: 'Dipercaya oleh ribuan petani dan agronomis di seluruh Indonesia'
  },
  {
    icon: '03',
    title: 'Harga Kompetitif',
    description: 'Harga terbaik dengan sistem pembayaran yang fleksibel'
  },
  {
    icon: '04',
    title: 'Pengiriman Cepat',
    description: 'Pengiriman ke seluruh nusantara dengan kemasan aman'
  }
];

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Jelajahi',
    description: 'Temukan benih yang Anda cari di marketplace kami'
  },
  {
    step: '2',
    title: 'Pilih',
    description: 'Bandingkan harga dan spesifikasi dari berbagai supplier'
  },
  {
    step: '3',
    title: 'Bayar',
    description: 'Pembayaran aman melalui Midtrans (transfer, e-wallet, kartu kredit)'
  },
  {
    step: '4',
    title: 'Terima',
    description: 'Benih sampai dengan aman ke pintu rumah Anda'
  }
];

export default function MainPage() {
  const [popularProducts, setPopularProducts] = useState<PopularProduct[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [categorizedProducts, setCategorizedProducts] = useState<{ [key: string]: Product[] }>({});
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeed, setSelectedSeed] = useState<Product | null>(null);
  const [buyQty, setBuyQty] = useState(1);
  const [popularLoading, setPopularLoading] = useState(true);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successItemName, setSuccessItemName] = useState("");
  const router = useRouter();

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  // Fetch Popular Seeds
  useEffect(() => {
    const fetchPopularSeeds = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/product/popular?minRating=4&limit=6&offset=0`);
        const json = await response.json();

        if (json.data && Array.isArray(json.data)) {
          const normalized = json.data.map((item: any) => ({
            productId: item.productId,
            certification: item.certification ?? null,
            productName: item.productName,
            category: item.category,
            price: Number(item.price) || 0,
            imageUrl: item.imageUrl,
            totalBought: typeof item.totalBought === 'number' ? item.totalBought : Number(item.totalBought),
            avgRating: typeof item.avgRating === 'number' ? item.avgRating : Number(item.avgRating),
            reviewCount: typeof item.reviewCount === 'number' ? item.reviewCount : Number(item.reviewCount),
          }));

          setPopularProducts(normalized.slice(0, 6));
        }
      } catch (error) {
        console.error("Gagal mengambil data produk populer:", error);
      } finally {
        setPopularLoading(false);
      }
    };

    fetchPopularSeeds();
  }, [apiBaseUrl]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      const token = getToken();
      if (!token) return;

      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/recommendations/me?limit=4`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;

        const json = await response.json();
        if (json.personalized === true && Array.isArray(json.data)) {
          setRecommendations(json.data.map((item: any) => ({
            ...item,
            price: Number(item.price) || 0,
          })));
        } else {
          setRecommendations([]);
        }
      } catch (error) {
        console.error('Gagal mengambil rekomendasi:', error);
      }
    };

    fetchRecommendations();
  }, [apiBaseUrl]);

  // Fetch Campaigns
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/campaign/conservations`);
        const json = await response.json();

        if (json.data && Array.isArray(json.data)) {
          setCampaigns(json.data.slice(0, 3));
        }
      } catch (error) {
        console.error("Gagal mengambil data kampanye:", error);
      } finally {
        setCampaignLoading(false);
      }
    };

    fetchCampaigns();
  }, [apiBaseUrl]);

  // Fetch Products by Category
  useEffect(() => {
    const fetchProductsByCategory = async () => {
      try {
        const categoryProducts: { [key: string]: Product[] } = {};

        // Fetch all products first
        const allRes = await fetch(`${apiBaseUrl}/api/v1/product`);
        const allJson = await allRes.json();
        if (allJson.data && Array.isArray(allJson.data)) {
          categoryProducts['all'] = allJson.data.filter((product: { status: string }) => ['ready', 'out_of_stock'].includes(product.status)).slice(0, 8);
        } else {
          categoryProducts['all'] = [];
        }

        for (const category of SEED_CATEGORIES) {
          const response = await fetch(`${apiBaseUrl}/api/v1/product?search=&category=${category}`);
          const json = await response.json();

          if (json.data && Array.isArray(json.data)) {
            categoryProducts[category] = json.data.filter((product: { status: string }) => ['ready', 'out_of_stock'].includes(product.status)).slice(0, 4);
          } else {
            categoryProducts[category] = [];
          }
        }

        setCategorizedProducts(categoryProducts);
      } catch (error) {
        console.error("Gagal mengambil produk berdasarkan kategori:", error);
      }
    };

    fetchProductsByCategory();
  }, [apiBaseUrl]);

  const handleSelectPopular = async (productId: string) => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/product/${productId}`);
      const json = await response.json();
      if (json.data) {
        setSelectedSeed(json.data);
        setBuyQty(1);
      }
    } catch (error) {
      console.error('Gagal mengambil detail produk:', error);
    }
  };

  const handleAddToCart = () => {
    if (selectedSeed) {
      const priceNum = typeof selectedSeed.price === 'number' ? selectedSeed.price : parseInt(String(selectedSeed.price).replace(/[^0-9]/g, '')) || 0;

      const cartItem = {
        productId: selectedSeed.productId,
        name: selectedSeed.productName,
        price: priceNum,
        qty: buyQty,
        image: selectedSeed.imageUrl || '/asset/placeholder.jpg',
        category: selectedSeed.category,
      };

      try {
        addToCart(cartItem);
        setSuccessItemName(selectedSeed.productName);
        setShowSuccessModal(true);
        setSelectedSeed(null); // close the detail modal
      } catch (error) {
        console.error('Error adding to cart:', error);
      }
    }
  };

  const handleBuyNowModal = () => {
    if (selectedSeed) {
      const buynowItem = [{
        productId: selectedSeed.productId,
        name: selectedSeed.productName,
        price: selectedSeed.price,
        qty: buyQty,
        image: selectedSeed.imageUrl || '/asset/placeholder.jpg',
        category: selectedSeed.category,
      }];

      document.cookie = `belibiji_buynow=${encodeURIComponent(JSON.stringify(buynowItem))}; path=/`;
      router.push('/cart/checkout?mode=buynow');
    }
  };

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-24 px-5 bg-white" style={{
        backgroundImage:
          "linear-gradient(to right, rgba(15,23,42,0.7), rgba(22,101,52,0.55)), url('/asset/home.png')",
        backgroundPosition: 'right 60%',
        backgroundSize: 'cover',
      }}>
        <FadeIn direction="up" delay={0.1} duration={0.8}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-400 text-gray-900 text-xs font-extrabold uppercase tracking-wider shadow-sm">
            🌱 Ekosistem Benih &amp; Pertanian Berkelanjutan
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mt-5 mb-5 mx-auto leading-tight drop-shadow-lg max-w-4xl">
            Solusi Benih Unggul dalam Satu Genggaman.
          </h1>
          <p className="text-base md:text-lg text-gray-100 max-w-2xl mx-auto mb-8 leading-relaxed">
            Temukan benih bersertifikasi langsung dari penangkar terpercaya, pelajari panduan agronomi, dan dukung pelestarian varietas lokal Indonesia.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => router.push('/marketplace')}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-yellow-400 to-green-500 text-white font-extrabold text-sm md:text-base shadow-lg hover:brightness-105 hover:scale-105 transition cursor-pointer"
            >
              Jelajahi Marketplace →
            </button>
            <button
              onClick={() => router.push('/edukasi')}
              className="px-7 py-3.5 rounded-full bg-white text-green-900 font-extrabold text-sm md:text-base shadow-md hover:bg-green-50 transition cursor-pointer"
            >
              📖 Panduan Menanam
            </button>
          </div>
        </FadeIn>
      </section>

      {/* Popular Seeds Section */}
      <section className="bg-cover bg-center py-10 px-5 rounded-t-3xl -mt-5" >
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg max-w-7xl mx-auto transition-colors">
          <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-2">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-wide">Benih Populer</h2>
            <button
              onClick={() => router.push('/marketplace')}
              className="text-green-600 dark:text-green-400 font-bold hover:underline text-sm"
            >
              Lihat Semua →
            </button>
          </div>

          {popularLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 animate-pulse">
                  <div className="h-44 w-full rounded-2xl bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
                  <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-6 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          ) : popularProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                    onClick={() => handleSelectPopular(seed.productId)}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              Belum ada produk yang tersedia saat ini.
            </div>
          )}
        </div>
      </section>

      {recommendations.length > 0 && (
        <section className="py-12 px-5 bg-green-50 dark:bg-gray-900 transition-colors">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-widest text-green-600 dark:text-green-400">Untuk Anda</p>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-wide">Rekomendasi Benih</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">Pilihan yang disesuaikan dengan riwayat belanja Anda.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.map((seed, index) => (
                <FadeIn key={seed.productId} direction="up" delay={0.1 * index}>
                  <PopularProductCard
                    certification={seed.certification}
                    title={seed.productName}
                    subtitle={CATEGORY_MAP[seed.category] || seed.category}
                    image={seed.imageUrl ?? '/asset/placeholder.jpg'}
                    price={`Rp ${seed.price.toLocaleString('id-ID')}`}
                    onClick={() => handleSelectPopular(seed.productId)}
                  />
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Active Campaigns Section */}
      <section className="py-16 px-5 bg-green-50 dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-wide">Kampanye Aktif</h2>
            <button
              onClick={() => router.push('/campaign')}
              className="text-green-600 font-bold hover:underline text-sm"
            >
              Lihat Semua Kampanye →
            </button>
          </div>

          {campaignLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-3xl bg-white dark:bg-gray-800 p-5 shadow-md animate-pulse">
                  <div className="h-40 w-full rounded-2xl bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
                  <div className="h-3 w-full rounded bg-gray-200 dark:bg-gray-700 mb-4" />
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          ) : campaigns.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {campaigns.map((campaign, index) => (
                <FadeIn key={campaign.campaignId} direction="up" delay={0.15 * index}>
                  <CampaignCard
                    campaign={campaign}
                    onClick={() => router.push(`/campaign/${campaign.campaignId}`)}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              Tidak ada kampanye aktif saat ini.
            </div>
          )}
        </div>
      </section>

      {/* Mission & SDG 2.5 Section */}
      <section className="py-16 px-5 bg-white dark:bg-gray-800 transition-colors overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            {/* Left - Decorative SDG Badge */}
            <FadeIn direction="left" duration={0.8}>
              <div className="flex items-center justify-center">
                <div className="relative w-80 h-80">
                  {/* SDG 2.5 Badge */}
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 via-green-400 to-green-600 rounded-full flex items-center justify-center shadow-2xl">
                    <div className="text-center">
                      <p className="text-white text-sm font-bold mb-2">UN Sustainable Development Goal</p>
                      <p className="text-white text-6xl font-black">2.5</p>
                      <p className="text-white text-xs font-semibold mt-2 px-4">Preserve Agricultural Biodiversity</p>
                    </div>
                  </div>

                  {/* Floating Icons */}
                  <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="absolute top-0 right-0 bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg">🌱</motion.div>
                  <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-0 left-0 bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg">🌾</motion.div>
                  <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} className="absolute top-1/2 right-10 bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg">🥬</motion.div>
                </div>
              </div>
            </FadeIn>

            {/* Right - Mission Content */}
            <FadeIn direction="right" duration={0.8} delay={0.2}>
              <div>
                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-6 tracking-wide">Misi Kami</h2>
                <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed mb-8">
                  BeliBiji berkomitmen untuk menjaga keanekaragaman hayati pertanian dan mendukung ketahanan pangan berkelanjutan di Indonesia. Kami percaya bahwa preservasi varietas benih tradisional dan modern adalah kunci untuk pertanian yang produktif dan sehat.
                </p>

                <div className="space-y-6">
                  <div className="border-l-4 border-green-500 pl-4">
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1 tracking-wider">Lestarikan Keragaman</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Menjaga varietas benih lokal dan internasional untuk generasi mendatang</p>
                  </div>

                  <div className="border-l-4 border-blue-500 pl-4">
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1 tracking-wider">Hubungkan Petani</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Menghubungkan petani langsung dengan supplier benih berkualitas terpercaya</p>
                  </div>

                  <div className="border-l-4 border-yellow-500 pl-4">
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1 tracking-wider">Keberlanjutan Pangan</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Mendukung sistem pertanian berkelanjutan untuk ketahanan pangan nasional</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Why Choose BeliBiji Section */}
      <section className="py-16 px-5 bg-green-50 dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-black text-center text-gray-900 dark:text-white mb-12 tracking-wide">Mengapa Memilih BeliBiji?</h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => (
              <FadeIn key={index} direction="up" delay={0.1 * index}>
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition text-center border-t-4 border-green-500 h-full">
                  <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center text-2xl font-black mb-5 shadow-sm">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 tracking-wider">{feature.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">{feature.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Seeds by Category Section */}
      <section className="py-16 px-5 bg-white dark:bg-gray-800 transition-colors">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-8 tracking-wide">Jelajahi Benih Berdasarkan Kategori</h2>

          {/* Category Tabs */}
          <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition ${selectedCategory === 'all'
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
            >
              Semua Produk
            </button>
            {SEED_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition ${selectedCategory === category
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
              >
                {CATEGORY_MAP[category] || category}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <motion.div layout className="mt-8">
            <AnimatePresence mode="wait">
              {categorizedProducts[selectedCategory]?.length > 0 ? (
                <motion.div
                  key={selectedCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
                >
                  {categorizedProducts[selectedCategory].map((seed) => (
                    <SeedCard
                      certification={seed.certification}
                      key={seed.productId}
                      title={seed.productName}
                      subtitle={seed.variety?.name || CATEGORY_MAP[seed.category] || seed.category}
                      image={seed.imageUrl || '/asset/placeholder.jpg'}
                      price={`Rp ${seed.price.toLocaleString('id-ID')}`}
                      onClick={() => { setSelectedSeed(seed); setBuyQty(1); }}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key={`empty-${selectedCategory}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-10 text-gray-400"
                >
                  Belum ada produk di kategori {selectedCategory === 'all' ? 'ini' : CATEGORY_MAP[selectedCategory] || selectedCategory}.
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-5 bg-green-50 dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-black text-center text-gray-900 dark:text-white mb-12 tracking-wide">Cara Kerja BeliBiji</h2>

          <div className="grid gap-8 md:grid-cols-4">
            {HOW_IT_WORKS.map((item, index) => (
              <FadeIn key={index} direction="up" delay={0.15 * index}>
                <div className="relative h-full">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg h-full border-t-4 border-green-500 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-lg mb-4 mx-auto">
                      {item.step}
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 tracking-wider">{item.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">{item.description}</p>
                  </div>

                  {/* Arrow Connector */}
                  {index < HOW_IT_WORKS.length - 1 && (
                    <div className="hidden md:flex absolute top-1/3 -right-4 text-green-500 text-2xl z-10">→</div>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedSeed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedSeed(null)}
        >
          <div
            className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl bg-white dark:bg-gray-800 p-6 shadow-2xl border border-gray-100 dark:border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 flex-shrink-0 mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-green-600 dark:text-green-400 font-bold">Detail Produk</p>
                <h3 className="mt-1 text-2xl font-black text-gray-900 dark:text-white">{selectedSeed.productName}</h3>
              </div>
              <button
                onClick={() => setSelectedSeed(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 transition"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 flex-shrink-0">
              <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700 h-44 border border-gray-200 dark:border-gray-600">
                <img
                  src={selectedSeed.imageUrl || '/asset/placeholder.jpg'}
                  alt={selectedSeed.productName}
                  onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2.5">
                <div className="rounded-xl bg-green-50 dark:bg-gray-900 p-3 border border-green-100 dark:border-gray-700">
                  <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-bold tracking-wider">Kategori</p>
                  <p className="font-bold text-gray-900 dark:text-white">{CATEGORY_MAP[selectedSeed.category] || selectedSeed.category}</p>
                </div>
                <div className="rounded-xl bg-yellow-50 dark:bg-gray-900 p-3 border border-yellow-100 dark:border-gray-700">
                  <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-bold tracking-wider">Harga</p>
                  <p className="font-bold font-mono text-yellow-700 dark:text-yellow-400">Rp {selectedSeed.price.toLocaleString('id-ID')}</p>
                </div>
                <div className="rounded-xl bg-green-50 dark:bg-gray-900 p-3 border border-green-100 dark:border-gray-700 flex flex-col justify-center">
                  <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-bold tracking-wider mb-1.5">Jumlah Beli</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                      className="w-7 h-7 rounded-md bg-white dark:bg-gray-800 border border-green-200 dark:border-gray-600 shadow-xs flex items-center justify-center font-bold text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-gray-700"
                    >
                      −
                    </button>
                    <span className="font-bold text-gray-900 dark:text-white w-6 text-center">{buyQty}</span>
                    <button
                      onClick={() => setBuyQty(Math.min(selectedSeed.quantity || 99, buyQty + 1))}
                      className="w-7 h-7 rounded-md bg-white dark:bg-gray-800 border border-green-200 dark:border-gray-600 shadow-xs flex items-center justify-center font-bold text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-gray-700"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-2 rounded-xl bg-gray-50 dark:bg-gray-900 p-3 border border-gray-200 dark:border-gray-700 flex justify-between items-center mt-1">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Harga</span>
                <span className="text-lg font-black font-mono text-green-600 dark:text-green-400">Rp {(selectedSeed.price * buyQty).toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700 flex flex-col flex-grow min-h-0">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400">Deskripsi Produk</p>
                <button
                  onClick={() => router.push(`/marketplace/${selectedSeed.productId}`)}
                  className="text-xs font-bold text-green-600 dark:text-green-400 hover:underline"
                >
                  Lihat Halaman Lengkap &amp; Ulasan →
                </button>
              </div>
              <div className="overflow-y-auto pr-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {selectedSeed.description || 'Benih pilihan berkualitas tinggi dari mitra penangkar BeliBiji.'}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700 flex sm:flex-row flex-col gap-3 flex-shrink-0">
              <button onClick={handleAddToCart} className="flex-1 rounded-xl border-2 border-green-500 bg-transparent py-2.5 text-sm font-bold text-green-600 dark:text-green-400 transition hover:bg-green-50 dark:hover:bg-gray-700">Tambah ke Keranjang</button>
              <button onClick={handleBuyNowModal} className="flex-1 rounded-xl bg-green-600 py-3 text-sm font-bold text-white transition hover:bg-green-700 shadow-md">Beli Sekarang</button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowSuccessModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 p-8 shadow-2xl flex flex-col items-center text-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center text-3xl mb-2">
              ✓
            </div>
            <h3 className="font-black text-gray-900 dark:text-white text-xl">Berhasil Ditambahkan!</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">{successItemName} telah masuk ke keranjang belanja Anda.</p>

            <div className="flex w-full gap-3 mt-4">
              <button
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
              >
                Lanjut Belanja
              </button>
              <button
                onClick={() => router.push('/cart')}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-green-500 hover:bg-green-600 transition shadow-md"
              >
                Lihat Keranjang
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
