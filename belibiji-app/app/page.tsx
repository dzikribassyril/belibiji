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

interface Campaign {
  campaignId: string;
  name: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  image_url?: string;
  category?: string;
}

const SEED_CATEGORIES = ['grain', 'herb', 'vegetable', 'Buah', 'Herbal'];

const FEATURES = [
  {
    icon: '✓',
    title: 'Benih Berkualitas Tinggi',
    description: 'Benih pilihan dari supplier terpercaya dengan sertifikasi resmi'
  },
  {
    icon: '🤝',
    title: 'Terpercaya oleh Petani',
    description: 'Dipercaya oleh ribuan petani dan agronomis di seluruh Indonesia'
  },
  {
    icon: '💰',
    title: 'Harga Kompetitif',
    description: 'Harga terbaik dengan sistem pembayaran yang fleksibel'
  },
  {
    icon: '📦',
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
  const [products, setProducts] = useState<Product[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [categorizedProducts, setCategorizedProducts] = useState<{[key: string]: Product[]}>({});
  const [selectedCategory, setSelectedCategory] = useState('grain');
  const [selectedSeed, setSelectedSeed] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const router = useRouter();

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  // REMINDER: Update this with your actual ID from your database
  const MY_SUPPLIER_ID = "isi-id-supplier-kamu-di-sini"; 

  // Fetch Popular Seeds
  useEffect(() => {
    const fetchPopularSeeds = async () => {
      if (MY_SUPPLIER_ID === "isi-id-supplier-kamu-di-sini") {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/product`);
        const json = await response.json();
        
        if (json.data) {
          setProducts(json.data.slice(0, 6));
        }
      } catch (error) {
        console.error("Gagal mengambil data produk populer:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularSeeds();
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
        const categoryProducts: {[key: string]: Product[]} = {};
        
        for (const category of SEED_CATEGORIES) {
          const response = await fetch(`${apiBaseUrl}/api/v1/product?search=&category=${category}`);
          const json = await response.json();
          
          if (json.data && Array.isArray(json.data)) {
            categoryProducts[category] = json.data.slice(0, 4);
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

  const handleAddToCart = () => {
    if (selectedSeed) {
      alert(`${selectedSeed.productName} telah ditambahkan ke keranjang!`);
      setSelectedSeed(null);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-5 bg-white" style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/home.png')",
        }}>
        <h1 className="text-6xl font-black m-0 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent" style={{ fontFamily: 'var(--font-dm-serif)', fontStyle: 'italic' }}>BeliBiji</h1>
        <p className="text-xl my-2.5 mx-0 text-white" style={{ fontFamily: 'var(--font-plus-jakarta)', fontWeight: 500 }}>Solusi Benih Unggul dalam Satu Genggaman.</p>
        <button 
          onClick={() => router.push('/marketplace')}
          className="px-10 py-4 text-lg font-bold text-white rounded-full bg-gradient-to-r from-yellow-400 to-green-400 shadow-lg transition duration-200 hover:scale-105 active:scale-95"
        >
          Mulai Cari Benih
        </button>
      </section>

      {/* Popular Seeds Section */}
      <section className="bg-cover bg-center py-10 px-5 rounded-t-3xl -mt-5" >
        <div className="bg-white rounded-2xl p-8 shadow-lg max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'var(--font-dm-serif)' }}>🌱 Benih Populer</h2>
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
              {products.slice(0, 3).map((seed) => (
                <SeedCard
                  key={seed.productId}
                  title={seed.productName}
                  subtitle={seed.variety?.name || seed.category}
                  image={seed.imageUrl ?? '/asset/placeholder.jpg'}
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

      {/* Active Campaigns Section */}
      <section className="py-16 px-5 bg-green-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-dm-serif)' }}>💚 Kampanye Aktif</h2>
            <button 
              onClick={() => router.push('/campaign')}
              className="text-green-600 font-bold hover:underline text-sm"
            >
              Lihat Semua Kampanye →
            </button>
          </div>

          {campaignLoading ? (
            <div className="text-center py-10 text-gray-400 italic">Memuat kampanye...</div>
          ) : campaigns.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.campaignId}
                  onClick={() => router.push(`/campaign/${campaign.campaignId}`)}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition cursor-pointer"
                >
                  <div className="h-40 bg-gray-200 overflow-hidden">
                    {campaign.image_url ? (
                      <img src={campaign.image_url} alt={campaign.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                        <span className="text-white text-5xl">🌾</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{campaign.name}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{campaign.description}</p>

                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Terkumpul</span>
                        <span>{Math.min(Math.round((campaign.collectedAmount / campaign.targetAmount) * 100), 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min((campaign.collectedAmount / campaign.targetAmount) * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-sm text-gray-700">
                      <p className="font-semibold">Rp {campaign.collectedAmount?.toLocaleString('id-ID') || '0'}</p>
                      <p className="text-gray-500 text-xs">dari Rp {campaign.targetAmount?.toLocaleString('id-ID') || '0'}</p>
                    </div>
                  </div>
                </div>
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
      <section className="py-16 px-5 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            {/* Left - Decorative SDG Badge */}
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
                <div className="absolute top-0 right-0 bg-white p-3 rounded-full shadow-lg">🌱</div>
                <div className="absolute bottom-0 left-0 bg-white p-3 rounded-full shadow-lg">🌾</div>
                <div className="absolute top-1/2 right-10 bg-white p-3 rounded-full shadow-lg">🥬</div>
              </div>
            </div>

            {/* Right - Mission Content */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'var(--font-dm-serif)' }}>Misi Kami</h2>
              <p className="text-gray-700 text-lg leading-relaxed mb-6">
                BeliBiji berkomitmen untuk menjaga keanekaragaman hayati pertanian dan mendukung ketahanan pangan berkelanjutan di Indonesia. Kami percaya bahwa preservasi varietas benih tradisional dan modern adalah kunci untuk pertanian yang produktif dan sehat.
              </p>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="text-3xl">🔗</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">Lestarikan Keragaman</h3>
                    <p className="text-gray-600 text-sm">Menjaga varietas benih lokal dan internasional untuk generasi mendatang</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="text-3xl">🤝</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">Hubungkan Petani</h3>
                    <p className="text-gray-600 text-sm">Menghubungkan petani langsung dengan supplier benih berkualitas terpercaya</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="text-3xl">🌾</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">Keberlanjutan Pangan</h3>
                    <p className="text-gray-600 text-sm">Mendukung sistem pertanian berkelanjutan untuk ketahanan pangan nasional</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose BeliBiji Section */}
      <section className="py-16 px-5 bg-green-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12" style={{ fontFamily: 'var(--font-dm-serif)' }}>Mengapa Memilih BeliBiji?</h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition text-center">
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Seeds by Category Section */}
      <section className="py-16 px-5 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-dm-serif)' }}>🌿 Jelajahi Benih Berdasarkan Kategori</h2>

          {/* Category Tabs */}
          <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
            {SEED_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition ${
                  selectedCategory === category
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {categorizedProducts[selectedCategory]?.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categorizedProducts[selectedCategory].map((seed) => (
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
              Belum ada produk di kategori {selectedCategory}.
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-5 bg-green-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12" style={{ fontFamily: 'var(--font-dm-serif)' }}>Cara Kerja BeliBiji</h2>

          <div className="grid gap-8 md:grid-cols-4">
            {HOW_IT_WORKS.map((item, index) => (
              <div key={index} className="relative">
                <div className="bg-white rounded-2xl p-6 shadow-lg h-full">
                  <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-lg mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2 text-lg">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>

                {/* Arrow Connector */}
                {index < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:flex absolute top-1/3 -right-4 text-green-500 text-2xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedSeed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl h-full max-h-[85vh] flex flex-col rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 flex-shrink-0 mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-green-600 font-bold">Detail Produk</p>
                <h3 className="mt-1 text-2xl font-black text-gray-900" style={{ fontFamily: 'var(--font-dm-serif)' }}>{selectedSeed.productName}</h3>
              </div>
              <button onClick={() => setSelectedSeed(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-red-100 transition">✕</button>
            </div>
      
            <div className="grid gap-4 sm:grid-cols-2 flex-shrink-0">
              <div className="rounded-2xl overflow-hidden bg-gray-100 h-44 border">
                <img src={selectedSeed.imageUrl || '/asset/placeholder.jpg'} alt={selectedSeed.productName} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-3">
                <div className="rounded-xl bg-green-50 p-3 border border-green-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Kategori</p>
                  <p className="font-bold text-gray-900">{selectedSeed.category}</p>
                </div>
                <div className="rounded-xl bg-yellow-50 p-3 border border-yellow-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Harga</p>
                  <p className="font-bold text-yellow-700" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {selectedSeed.price.toLocaleString('id-ID')}</p>
                </div>
                <div className="rounded-xl bg-green-50 p-3 border border-green-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Kuantitas</p>
                  <p className="font-bold text-gray-900">{selectedSeed.quantity}</p>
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
              <button onClick={() => router.push('/cart/checkout')} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white transition hover:bg-green-700 shadow-md">Beli Sekarang</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}