"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import { getCart, clearCart } from '@/lib/cartCookie';
import { getCookie } from '@/lib/cookies';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  category: string;
}

const SHIPPING_COST = 30000;

// Inner component that safely uses useSearchParams
function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  // Load cart from cookies
  useEffect(() => {
    try {
      const cart = getCart();
      if (cart.length === 0) {
        router.push('/cart');
        return;
      }
      setCartItems(cart);
    } catch (error) {
      console.error('Error loading cart:', error);
      router.push('/cart');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const total = subtotal + SHIPPING_COST;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!fullName || !phone || !address) {
      alert('Silakan lengkapi semua data pengiriman');
      return;
    }

    if (cartItems.length === 0) {
      alert('Keranjang Anda kosong');
      return;
    }

    setSubmitting(true);

    try {
      const token = getCookie('belibiji_token');
      if (!token) {
        alert('Silakan login terlebih dahulu');
        router.push('/auth/login');
        return;
      }

      // Create order
      const response = await fetch(`${apiBaseUrl}/api/v1/order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cartItems.map(item => ({
            productId: item.productId,
            quantity: item.qty
          })),
          shippingAddress: `${fullName}, ${phone}\n${address}`,
          shippingCost: SHIPPING_COST
        })
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || 'Gagal membuat pesanan');
        return;
      }

      // Clear cart after successful order
      clearCart();

      // Redirect to Midtrans
      if (result.data?.payment?.redirectUrl) {
        window.location.href = result.data.payment.redirectUrl;
      } else {
        alert('Gagal mendapatkan halaman pembayaran');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Gagal melakukan checkout, silakan coba lagi');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col">
        <Header />
        <main className="flex-grow py-10 px-5">
          <div className="max-w-6xl mx-auto text-center py-20 text-gray-500">
            Memuat checkout...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header />
      
      <main className="flex-grow py-10 px-5">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8" style={{ fontFamily: 'var(--font-dm-serif)' }}>Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Side: Shipping Details */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleCheckout} className="space-y-6">
                {/* Shipping Info */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                    <span className="text-green-500">📍</span> Informasi Pengiriman
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama Lengkap"
                      className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none text-gray-900"
                      required
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nomor Telepon"
                      className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none text-gray-900"
                      required
                    />
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Alamat Lengkap (Jln, Kota, Provinsi, Kode Pos)"
                      className="w-full md:col-span-2 p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none h-24 text-gray-900"
                      required
                    />
                  </div>
                </div>

                {/* Shipping Method */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                    <span className="text-blue-500">🚚</span> Metode Pengiriman
                  </h2>
                  <div className="p-4 border-2 border-green-500 rounded-xl bg-green-50 font-semibold text-green-700">
                    Regular Shipping - Rp {SHIPPING_COST.toLocaleString('id-ID')} (3-5 hari kerja)
                  </div>
                </div>

                {/* Cart Items */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                    <span className="text-yellow-500">🛒</span> Item Pesanan
                  </h2>
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={item.productId} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center text-2xl">
                            {item.image.startsWith('http') ? (
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              item.image
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">{item.name}</p>
                            <p className="text-sm text-gray-500" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>{item.qty} x Rp {item.price.toLocaleString('id-ID')}</p>
                          </div>
                        </div>
                        <p className="font-bold text-gray-800" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {(item.price * item.qty).toLocaleString('id-ID')}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-yellow-400 to-green-500 text-white py-4 rounded-2xl font-bold text-lg hover:brightness-110 transition shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Memproses...' : 'Lanjut ke Pembayaran'}
                </button>

                <Link href="/cart" className="block text-center text-sm text-gray-500 hover:text-green-600 font-medium">
                  ← Kembali ke Keranjang
                </Link>
              </form>
            </div>

            {/* Right Side: Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-green-400 sticky top-5">
                <h2 className="text-xl font-bold mb-6 text-gray-800" style={{ fontFamily: 'var(--font-dm-serif)' }}>Ringkasan Pesanan</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartItems.length} item)</span>
                    <span style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Ongkir</span>
                    <span style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {SHIPPING_COST.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-xl font-extrabold text-gray-800">
                    <span>Total</span>
                    <span className="text-green-600" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {total.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-xl text-sm text-green-700 mb-6">
                  <p className="font-semibold mb-2">✓ Keamanan Terjamin</p>
                  <p className="text-xs">Pembayaran diproses melalui Midtrans dengan enkripsi tingkat bank</p>
                </div>

                <p className="text-[10px] text-gray-400 text-center">
                  Dengan melanjutkan, Anda setuju dengan syarat dan ketentuan kami
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Loading fallback while Suspense resolves
function CheckoutFallback() {
  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header />
      <main className="flex-grow py-10 px-5">
        <div className="max-w-6xl mx-auto text-center py-20 text-gray-500">
          Memuat checkout...
        </div>
      </main>
      <Footer />
    </div>
  );
}

// Default export wraps content in Suspense to satisfy Next.js SSR requirements
export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutContent />
    </Suspense>
  );
}