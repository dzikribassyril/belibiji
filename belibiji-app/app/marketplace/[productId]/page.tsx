"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import ProductEducationGuide from '@/app/components/ProductEducationGuide';
import ReviewImageGallery from '@/app/components/ReviewImageGallery';
import { getCookie } from '@/lib/cookies';
import PopularProductCard from '@/app/components/PopularProductCard';
import CertificationDetails from '@/app/components/CertificationDetails';
import type { ProductCertification } from '@/lib/certification';

interface Supplier {
  supplierId: string;
  farmName: string;
  farmLocation: string;
}

interface SeedVariety {
  varietyId: string;
  name: string;
  plantType: string;
}

interface Warehouse {
  warehouseId: string;
  name: string;
  location: string;
}

interface ProductReview {
  reviewId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
  images?: string[];
  imageUrl?: string | null;
  user: {
    userId: string;
    name: string;
  };
  orderItem: {
    orderItemId: string;
    orderId: string;
  };
}

interface Product {
  certification?: ProductCertification | null;
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
  packageQuantity?: number | null;
  packageUnit?: string | null;
  plantingNote?: string | null;
  images?: { imageId: string; imageUrl: string; imageType: string }[];
  description: string | null;
  createdAt: string;
  supplier: Supplier;
  variety: SeedVariety;
  warehouse: Warehouse;
  reviews: ProductReview[];
}

interface CartItem {
  productId: string;
  productName?: string;
  name?: string;
  price: number;
  quantity?: number;
  qty?: number;
  imageUrl?: string | null;
  image?: string | null;
  category?: string;
  description?: string | null;
}

interface SimilarProduct {
  certification?: ProductCertification | null;
  productId: string;
  productName: string;
  category: string;
  price: number;
  imageUrl: string | null;
  score: number;
}

export default function ProductDetail() {
  const params = useParams();
  const productId = params.productId as string;
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<SimilarProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/v1/product/${productId}`);
        if (!response.ok) throw new Error('Product not found');

        const json = await response.json();
        setProduct(json.data);
      } catch (error) {
        console.error('Error fetching product:', error);
        router.push('/marketplace');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId, apiBaseUrl, router]);

  useEffect(() => {
    if (!productId) return;
    fetch(`${apiBaseUrl}/api/v1/recommendations?productId=${encodeURIComponent(productId)}&limit=4`)
      .then((response) => response.ok ? response.json() : null)
      .then((json) => setSimilarProducts(json?.data || []))
      .catch((error) => console.error('Gagal mengambil produk serupa:', error));
  }, [productId, apiBaseUrl]);

  const handleAddToCart = async () => {
    if (!product || quantity <= 0) return;

    setAddingToCart(true);
    try {
      const cart: CartItem[] = JSON.parse(getCookie('belibiji_cart') || '[]');

      // Check if product already in cart
      const existingItemIndex = cart.findIndex(item => item.productId === product.productId);

      if (existingItemIndex > -1) {
        // Update quantity if product already exists
        const currentQty = cart[existingItemIndex].qty || cart[existingItemIndex].quantity || 0;
        cart[existingItemIndex].qty = currentQty + quantity;
        cart[existingItemIndex].quantity = currentQty + quantity;
      } else {
        // Add new item to cart with correct field names
        cart.push({
          productId: product.productId,
          productName: product.productName,
          name: product.productName,
          price: product.price,
          quantity: quantity,
          qty: quantity,
          imageUrl: product.imageUrl,
          image: product.imageUrl || '/asset/placeholder.jpg',
          category: product.category,
          description: product.description
        });
      }

      // Save to cookie
      document.cookie = `belibiji_cart=${encodeURIComponent(JSON.stringify(cart))}; path=/`;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('belibiji_cart_updated'));
      }

      setShowSuccessModal(true);
      setQuantity(1);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Gagal menambahkan ke keranjang');
    } finally {
      setAddingToCart(false);
    }
  };

  const calculateAverageRating = () => {
    if (!product?.reviews || product.reviews.length === 0) return 0;
    const total = product.reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / product.reviews.length).toFixed(1);
  };

  const handleBuyNow = async () => {
    if (!product || quantity <= 0) return;

    setAddingToCart(true);
    try {
      // Create a specific buy now cart
      const buynowItem = [{
        productId: product.productId,
        name: product.productName,
        price: product.price,
        qty: quantity,
        image: product.imageUrl || '/asset/placeholder.jpg',
        category: product.category,
      }];

      document.cookie = `belibiji_buynow=${encodeURIComponent(JSON.stringify(buynowItem))}; path=/`;
      router.push('/cart/checkout?mode=buynow');
    } catch (error) {
      console.error('Error during checkout:', error);
      alert('Gagal memproses checkout');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center text-gray-500">Memuat detail produk...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center text-gray-500">Produk tidak ditemukan</div>
        </main>
        <Footer />
      </div>
    );
  }

  const averageRating = calculateAverageRating();

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      <main className="px-5 py-10 max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex gap-2 text-sm text-gray-600 dark:text-gray-400 mb-8">
          <button onClick={() => router.push('/marketplace')} className="hover:text-green-600 dark:hover:text-green-400 transition">
            Marketplace
          </button>
          <span>/</span>
          <span className="text-gray-900 dark:text-white font-semibold">{product.productName}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Product Image Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center transition-colors">
            {selectedImage || product.imageUrl ? (
              <div className="relative w-full h-96">
                <Image
                  src={selectedImage || product.imageUrl || ''}
                  alt={product.productName}
                  fill
                  priority
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="w-full h-96 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500 transition-colors">
                <div className="text-center">
                  <div className="text-4xl mb-2 text-gray-300">No Image</div>
                  <p>Gambar tidak tersedia</p>
                </div>
              </div>
            )}
            {(product.images?.length ?? 0) > 0 && <div className="flex flex-wrap gap-3 mt-4" aria-label="Galeri produk">
              {product.imageUrl && <button type="button" onClick={() => setSelectedImage(null)} className="min-h-11 px-3 border rounded-lg">Gambar utama</button>}
              {product.images?.map((image, index) => <button type="button" key={image.imageId} onClick={() => setSelectedImage(image.imageUrl)} className="min-h-11 px-3 border rounded-lg">{image.imageType} {index + 1}</button>)}
            </div>}
          </div>

          {/* Product Info Section */}
          <div className="space-y-6">
            {/* Product Header */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase">
                  {product.category}
                </span>
                {product.quantity > 0 ? (
                  <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                    Tersedia
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                    Habis
                  </span>
                )}
              </div>

              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{product.productName}</h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={star <= Math.round(Number(averageRating)) ? 'text-yellow-400 text-xl' : 'text-gray-300 dark:text-gray-600 text-xl'}>
                      ★
                    </span>
                  ))}
                </div>
                <span className="text-gray-600 dark:text-gray-400">{averageRating} ({product.reviews.length} review)</span>
              </div>
            </div>

            {/* Price and Stock */}
            <div className="bg-gradient-to-br from-green-50 dark:from-gray-800 to-blue-50 dark:to-gray-700 rounded-xl p-6 border border-green-200 dark:border-gray-600 transition-colors">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Harga Satuan</p>
              <h2 className="text-3xl font-bold text-green-600 dark:text-green-400 mb-4">
                Rp {Number(product.price).toLocaleString('id-ID')}
              </h2>
              <p className="text-gray-700 dark:text-gray-300">
                Stok Tersedia: <span className="font-bold text-gray-900 dark:text-white">{product.quantity} unit</span>
              </p>
              {product.packageQuantity && product.packageUnit && <p className="text-gray-700 dark:text-gray-300 mt-2">Isi kemasan: {product.packageQuantity} {product.packageUnit}</p>}
              {product.plantingNote && <p className="text-gray-700 dark:text-gray-300 mt-2">Petunjuk tanam: {product.plantingNote}</p>}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Deskripsi Produk</h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 transition-colors">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Jumlah</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    setQuantity(Math.min(Math.max(1, val), product.quantity));
                  }}
                  className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-transparent rounded-lg text-center font-bold text-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  onClick={() => setQuantity(Math.min(quantity + 1, product.quantity))}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  +
                </button>
                <span className="text-gray-600 dark:text-gray-400 text-sm ml-auto">Max: {product.quantity}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.quantity === 0}
                className="flex-1 px-6 py-2.5 border-2 border-green-500 bg-transparent text-green-600 dark:text-green-400 font-bold rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 transition disabled:border-gray-400 disabled:text-gray-400 disabled:hover:bg-transparent"
              >
                {addingToCart ? 'Menambahkan...' : 'Tambah ke Keranjang'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={addingToCart || product.quantity === 0}
                className="flex-1 px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition disabled:bg-gray-400"
              >
                {addingToCart ? 'Memproses...' : 'Beli Sekarang'}
              </button>
            </div>
          </div>
        </div>

        {similarProducts.length > 0 && <section className="mb-8">
          <h2 className="mb-5 text-2xl font-black text-gray-900 dark:text-white">Produk Serupa</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarProducts.map((item) => <PopularProductCard certification={item.certification} key={item.productId} title={item.productName} subtitle={item.category} image={item.imageUrl ?? '/asset/placeholder.jpg'} price={`Rp ${item.price.toLocaleString('id-ID')}`} onClick={() => router.push(`/marketplace/${item.productId}`)} />)}
          </div>
        </section>}

        {/* Product Details Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm mb-8 transition-colors">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Informasi Produk</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Supplier Info */}
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 uppercase tracking-wider">
                Petani / Pemasok
              </h3>
              <p className="text-gray-800 dark:text-gray-200 font-semibold mb-1">{product.supplier.farmName}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{product.supplier.farmLocation}</p>
            </div>

            {/* Seed Variety Info */}
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 uppercase tracking-wider">
                Varietas Benih
              </h3>
              <p className="text-gray-800 dark:text-gray-200 font-semibold mb-1">{product.variety.name}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Tipe: {product.variety.plantType}</p>
            </div>

            {/* Warehouse Info */}
            <div className="border-l-4 border-yellow-500 pl-4">
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 uppercase tracking-wider">
                Gudang
              </h3>
              <p className="text-gray-800 dark:text-gray-200 font-semibold mb-1">{product.warehouse.name}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{product.warehouse.location}</p>
            </div>

            {/* Product Created Info */}
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 uppercase tracking-wider">
                Tanggal Produk
              </h3>
              <p className="text-gray-800 dark:text-gray-200 font-semibold mb-1">
                {new Date(product.createdAt).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">ID: {product.productId}</p>
            </div>
          </div>
        </div>

        {/* Education & Agronomy Guide */}
        <CertificationDetails certification={product.certification} />
        <ProductEducationGuide
          productName={product.productName}
          varietyName={product.variety?.name}
          plantType={product.variety?.plantType}
        />

        {/* Reviews Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm transition-colors">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Review Produk ({product.reviews.length})
          </h2>

          {product.reviews.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <p className="text-lg mb-2 font-semibold">Belum ada review</p>
              <p className="text-sm">Jadilah yang pertama memberikan review untuk produk ini</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((review) => (
                <div key={review.reviewId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{review.user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={star <= review.rating ? 'text-yellow-400 text-lg' : 'text-gray-300 dark:text-gray-600 text-lg'}>
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-gray-700 dark:text-gray-300 mt-3">{review.comment}</p>
                  )}

                  {/* Review Photos */}
                  {(() => {
                    const reviewImages = review.images || (review.imageUrl ? [review.imageUrl] : []);
                    return reviewImages.length > 0 ? (
                      <ReviewImageGallery images={reviewImages} />
                    ) : null;
                  })()}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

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
            <p className="text-gray-600 dark:text-gray-400 font-medium">{product.productName} telah masuk ke keranjang belanja Anda.</p>
            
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
