"use client";

import React, { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import { getCart, clearCart } from '@/lib/cartCookie';
import { getCookie } from '@/lib/cookies';

declare global {
  interface Window {
    snap: { pay: (token: string, options: any) => void };
  }
}

interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  category: string;
}

interface FieldErrors {
  fullName?: string;
  phone?: string;
  address?: string;
}

const SHIPPING_COST = 30000;

function CheckoutPageContent() {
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

  // Validation state
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Confirm dialog state
  const [showConfirm, setShowConfirm] = useState(false);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  // Load Midtrans Snap
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.async = true;
    script.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '');
    document.body.appendChild(script);
    return () => { if (document.body.contains(script)) document.body.removeChild(script); };
  }, []);

  // Load cart
  useEffect(() => {
    try {
      let cart: CartItem[] = [];
      if (mode === 'buynow') {
        const cookies = document.cookie.split(';');
        const buynowCookie = cookies.find(c => c.trim().startsWith('belibiji_buynow='));
        if (buynowCookie) {
          cart = JSON.parse(decodeURIComponent(buynowCookie.trim().substring('belibiji_buynow='.length)));
        }
      } else {
        cart = getCart();
      }
      if (cart.length === 0) { router.push('/cart'); return; }
      setCartItems(cart);
    } catch {
      router.push('/cart');
    } finally {
      setLoading(false);
    }
  }, [router, mode]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const total = subtotal + SHIPPING_COST;

  // ── Validation ──────────────────────────────────────────
  function validateField(name: string, value: string): string | undefined {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return 'Nama lengkap tidak boleh kosong.';
        if (value.trim().length < 3) return 'Nama minimal 3 karakter.';
        return undefined;
      case 'phone':
        if (!value.trim()) return 'Nomor telepon tidak boleh kosong.';
        if (value.length < 9) return 'Nomor telepon minimal 9 digit.';
        if (value.length > 15) return 'Nomor telepon maksimal 15 digit.';
        return undefined;
      case 'address':
        if (!value.trim()) return 'Alamat tidak boleh kosong.';
        if (value.trim().length < 10) return 'Mohon isi alamat lengkap.';
        return undefined;
      default:
        return undefined;
    }
  }

  function validateAll(): FieldErrors {
    return {
      fullName: validateField('fullName', fullName),
      phone: validateField('phone', phone),
      address: validateField('address', address),
    };
  }

  function handleBlur(name: string, value: string) {
    setTouched(prev => ({ ...prev, [name]: true }));
    setFieldErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const onlyNums = e.target.value.replace(/[^0-9]/g, '');
    setPhone(onlyNums);
    if (touched.phone) setFieldErrors(prev => ({ ...prev, phone: validateField('phone', onlyNums) }));
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFullName(e.target.value);
    if (touched.fullName) setFieldErrors(prev => ({ ...prev, fullName: validateField('fullName', e.target.value) }));
  }

  function handleAddressChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setAddress(e.target.value);
    if (touched.address) setFieldErrors(prev => ({ ...prev, address: validateField('address', e.target.value) }));
  }

  // ── Submit flow ─────────────────────────────────────────
  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Mark all as touched so errors show
    setTouched({ fullName: true, phone: true, address: true });
    const errors = validateAll();
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;
    // Show confirmation dialog
    setShowConfirm(true);
  }

  async function handleConfirmedCheckout() {
    setShowConfirm(false);
    setSubmitting(true);

    try {
      const token = getCookie('belibiji_token');
      if (!token) { router.push('/auth/login'); return; }

      const response = await fetch(`${apiBaseUrl}/api/v1/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: cartItems.map(item => ({ productId: item.productId, quantity: item.qty })),
          shippingAddress: `${fullName}, ${phone}\n${address}`,
          shippingCost: SHIPPING_COST,
        }),
      });

      const result = await response.json();
      if (!response.ok) { alert(result.message || 'Gagal membuat pesanan'); return; }

      if (mode === 'buynow') {
        document.cookie = 'belibiji_buynow=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      } else {
        clearCart();
      }

      const snapToken = result.data?.payment?.token;
      if (snapToken && window.snap) {
        window.snap.pay(snapToken, {
          onSuccess: (res: any) => router.push(`/order/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`),
          onPending: (res: any) => router.push(`/order/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`),
          onError: (res: any) => router.push(`/order/finish?order_id=${res.order_id}&transaction_status=failed&payment_type=${res.payment_type}`),
          onClose: () => setSubmitting(false),
        });
      } else {
        alert('Gagal memuat halaman pembayaran');
        setSubmitting(false);
      }
    } catch {
      alert('Gagal melakukan checkout, silakan coba lagi');
      setSubmitting(false);
    }
  }

  const hasErrors = Object.values(validateAll()).some(Boolean);

  // ── Input class helper ──────────────────────────────────
  const inputBase = 'w-full px-4 py-3 rounded-xl border text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 transition';
  function inputClass(field: string) {
    const hasError = touched[field] && fieldErrors[field as keyof FieldErrors];
    return `${inputBase} ${hasError ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 dark:border-gray-600 focus:ring-green-300'}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <p className="text-gray-400 text-sm italic">Memuat checkout…</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col transition-colors">
      <Header />

      <main className="flex-grow py-12 px-5">
        <div className="max-w-6xl mx-auto">

          {/* Page title */}
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.25em] text-green-600 dark:text-green-400 uppercase mb-1">Langkah Terakhir</p>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Checkout</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── Left: form ── */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleFormSubmit} noValidate className="space-y-6">

                {/* Shipping Info */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <h2 className="text-base font-black text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center text-sm">📍</span>
                    Informasi Pengiriman
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Nama Lengkap <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={handleNameChange}
                        onBlur={() => handleBlur('fullName', fullName)}
                        placeholder="Contoh: Budi Santoso"
                        className={inputClass('fullName')}
                      />
                      {touched.fullName && fieldErrors.fullName && (
                        <p className="text-xs text-red-500">{fieldErrors.fullName}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Nomor Telepon <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={handlePhoneChange}
                        onBlur={() => handleBlur('phone', phone)}
                        placeholder="081234567890"
                        inputMode="numeric"
                        className={inputClass('phone')}
                      />
                      {touched.phone && fieldErrors.phone && (
                        <p className="text-xs text-red-500">{fieldErrors.phone}</p>
                      )}
                    </div>

                    {/* Address */}
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Alamat Lengkap <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        value={address}
                        onChange={handleAddressChange}
                        onBlur={() => handleBlur('address', address)}
                        placeholder="Jl. Merdeka No. 10, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos"
                        rows={3}
                        className={`${inputClass('address')} resize-none`}
                      />
                      {touched.address && fieldErrors.address && (
                        <p className="text-xs text-red-500">{fieldErrors.address}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Shipping Method */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <h2 className="text-base font-black text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm">🚚</span>
                    Metode Pengiriman
                  </h2>
                  <div className="flex items-center justify-between p-4 border-2 border-green-500 rounded-xl bg-green-50 dark:bg-green-900/20">
                    <div>
                      <p className="text-sm font-black text-green-700 dark:text-green-400">Regular Shipping</p>
                      <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">Estimasi 3–5 hari kerja</p>
                    </div>
                    <span className="text-sm font-black text-green-700 dark:text-green-400">
                      Rp {SHIPPING_COST.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Cart Items */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <h2 className="text-base font-black text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 flex items-center justify-center text-sm">🛒</span>
                    Item Pesanan
                  </h2>
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-green-100 dark:bg-gray-600 flex-shrink-0">
                            {item.image.startsWith('http') ? (
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl">{item.image}</div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{item.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.qty} × Rp {item.price.toLocaleString('id-ID')}</p>
                          </div>
                        </div>
                        <p className="text-sm font-black text-gray-900 dark:text-white flex-shrink-0">
                          Rp {(item.price * item.qty).toLocaleString('id-ID')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-yellow-400 to-green-500 text-white py-4 rounded-2xl font-black text-base hover:brightness-105 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Memproses…' : 'Lanjut ke Pembayaran →'}
                </button>

                <Link href="/cart" className="block text-center text-sm text-gray-400 hover:text-green-600 transition font-medium">
                  ← Kembali ke Keranjang
                </Link>
              </form>
            </div>

            {/* ── Right: summary ── */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 sticky top-5">
                <h2 className="text-base font-black text-gray-900 dark:text-white mb-5">Ringkasan Pesanan</h2>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Subtotal ({cartItems.reduce((a, i) => a + i.qty, 0)} item)</span>
                    <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Ongkir</span>
                    <span style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Rp {SHIPPING_COST.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="border-t dark:border-gray-700 pt-3 flex justify-between">
                    <span className="font-black text-gray-900 dark:text-white">Total</span>
                    <span className="font-black text-green-600 dark:text-green-400">Rp {total.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 p-4 rounded-xl mb-4">
                  <p className="text-xs font-black text-green-700 dark:text-green-400 mb-1">✓ Pembayaran Aman</p>
                  <p className="text-xs text-green-600 dark:text-green-500 leading-relaxed">Diproses melalui Midtrans dengan enkripsi tingkat bank</p>
                </div>

                <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                  Dengan melanjutkan, Anda menyetujui syarat dan ketentuan BeliBiji
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ── Confirm Dialog ── */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 shadow-2xl p-7 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-green-600 dark:text-green-400 uppercase mb-1">Konfirmasi Data</p>
              <h3 className="text-lg font-black text-gray-900 dark:text-white">Cek Data Pengiriman</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Pastikan data berikut sudah benar sebelum melanjutkan pembayaran.</p>
            </div>

            {/* Data preview */}
            <div className="space-y-3">
              <div className="rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Nama Lengkap</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{fullName}</p>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Nomor Telepon</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{phone}</p>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Alamat</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white whitespace-pre-line">{address}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                ← Ubah Data
              </button>
              <button
                onClick={handleConfirmedCheckout}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-green-600 hover:bg-green-700 transition shadow-md"
              >
                Sudah Benar ✓
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col">
          <Header />
          <main className="flex-grow flex items-center justify-center">
            <p className="text-gray-400 text-sm italic">Memuat checkout…</p>
          </main>
          <Footer />
        </div>
      }
    >
      <CheckoutPageContent />
    </Suspense>
  );
}