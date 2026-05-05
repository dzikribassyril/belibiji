"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import SeedCard from '@/app/components/SeedCard';
import { getToken } from '@/lib/api/auth';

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
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [supplierStatus, setSupplierStatus] = useState<'none' | 'pending' | 'verified' | 'rejected'>('none');
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProductsAndStatus = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
        const token = getToken();

        // Fetch Supplier Status
        if (token) {
          try {
            const suppRes = await fetch(`${apiUrl}/api/v1/supply/suppliers/me`, {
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
        const endpoint = `${apiUrl}/api/v1/product`;        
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
    
  }, []);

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
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/marketplace.png')",
        }}
      >
        <h1 className="text-6xl mb-5 max-w-6xl font-black">
          Jual Beli Benih dan Hasil Panen
        </h1>
        <button
          onClick={handleSellProduct}
          disabled={btnProps.disabled}
          className={`mt-10 w-fit px-8 py-3 bg-gradient-to-r text-white text-lg font-bold rounded-lg shadow-lg transition duration-200 ease-out hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 active:scale-95 ${btnProps.disabled ? '!scale-100' : ''} ${btnProps.cls}`}
        >
          {btnProps.text}
        </button>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-black">Populer</h2>
          {/* FIX 4: value and onKeyDown wired up */}
          <input
            type="text"
            placeholder="Cari di sini..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearchRedirect}
            className="w-96 px-5 py-2 border-2 border-gray-300 rounded-full outline-none text-black placeholder:text-black"
          />
        </div>

        {/* FIX 5: Loading and product grid are now OUTSIDE the modal */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">
            Memuat produk...
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayProducts.map((product) => (
              <SeedCard
                key={product.productId}
                productId={product.productId}
                title={product.productName}
                subtitle={product.variety?.name || product.category}
                image={product.imageUrl ?? '/asset/placeholder.jpg'}
                priceNumber={typeof product.price === 'number' ? product.price : parseInt(String(product.price))}
                price={
                  typeof product.price === 'number'
                    ? `Rp ${product.price.toLocaleString('id-ID')}`
                    : product.price
                }
                category={product.category}
                onClick={() => router.push(`/marketplace/${product.productId}`)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}