"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import { getCart, removeFromCart, updateCartQty } from '@/lib/cartCookie';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  category: string;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Load cart from cookies on mount
  useEffect(() => {
    try {
      const cart = getCart();
      setCartItems(cart);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fungsi Tambah/Kurang Qty
  const updateQty = (productId: string, delta: number) => {
    const item = cartItems.find(i => i.productId === productId);
    if (item) {
      const newQty = Math.max(1, item.qty + delta);
      updateCartQty(productId, newQty);
      setCartItems(prev =>
        prev.map(i =>
          i.productId === productId 
            ? { ...i, qty: newQty } 
            : i
        )
      );
    }
  };

  // Fungsi Hapus Item
  const removeItem = (productId: string) => {
    setItemToDelete(productId);
  };

  const confirmRemoveItem = () => {
    if (itemToDelete) {
      removeFromCart(itemToDelete);
      setCartItems(prev => prev.filter(item => item.productId !== itemToDelete));
      setItemToDelete(null);
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col">
        <Header />
        <main className="flex-grow py-10 px-5">
          <div className="max-w-5xl mx-auto text-center py-20 text-gray-500 dark:text-gray-400">
            Memuat keranjang...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col">
      <Header />
      
      <main className="flex-grow py-10 px-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-black text-gray-800 dark:text-gray-100 mb-8 flex items-center gap-3">
            <span className="bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-sm text-2xl">🛒</span> Keranjang Belanja
          </h1>

          {cartItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Daftar Item (Kiri) */}
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition hover:shadow-md">
                    {/* Gambar/Emoji */}
                    <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center text-4xl overflow-hidden shrink-0">
                      {item.image && typeof item.image === 'string' && (item.image.startsWith('http') || item.image.startsWith('/')) ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }}
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : item.image ? (
                        item.image
                      ) : (
                        '📦'
                      )}
                    </div>
                    
                    {/* Detail */}
                    <div className="flex-grow">
                      <p className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">{item.category}</p>
                      <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg">{item.name}</h3>
                      <p className="text-green-700 dark:text-green-500 font-black">Rp {item.price.toLocaleString('id-ID')}</p>
                    </div>

                    {/* Kontrol Qty */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center bg-gray-50 dark:bg-gray-700 rounded-full border border-gray-200 dark:border-gray-600 p-1">
                        <button 
                          onClick={() => updateQty(item.productId, -1)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-sm text-gray-700 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 transition font-bold dark:text-white"
                        >
                          -
                        </button>
                        <span className="px-4 font-bold text-gray-700 dark:text-gray-200">{item.qty}</span>
                        <button 
                          onClick={() => updateQty(item.productId, 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-sm text-gray-700 hover:bg-green-50 dark:hover:bg-green-900/30 hover:text-green-600 transition font-bold dark:text-white"
                        >
                          +
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-red-400 hover:text-red-600 font-medium transition underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ringkasan Bayar (Kanan) */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border-2 border-green-400 dark:border-green-600 sticky top-5">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">Total Harga</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>Total Item</span>
                      <span className="font-bold text-gray-800 dark:text-gray-100">{cartItems.reduce((a, b) => a + b.qty, 0)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-black text-gray-800 dark:text-gray-100 pt-3 border-t dark:border-gray-700">
                      <span>Subtotal</span>
                      <span className="text-green-600 dark:text-green-400">Rp {subtotal.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <Link href="/cart/checkout">
                    <button className="w-full bg-gradient-to-r from-yellow-400 to-green-500 text-white py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-95 transition shadow-lg">
                      Lanjut ke Checkout
                    </button>
                  </Link>
                  
                  <p className="text-[10px] text-gray-400 text-center mt-4">
                    Harga belum termasuk biaya pengiriman yang akan dihitung di halaman berikutnya.
                  </p>
                </div>
              </div>

            </div>
          ) : (
            /* Tampilan Jika Kosong */
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-20 text-center border-2 border-dashed border-gray-200 dark:border-gray-700">
              <div className="text-6xl mb-4">🪴</div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Keranjangmu masih kosong</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2 mb-8">Yuk, cari benih unggul untuk lahanmu sekarang!</p>
              <Link href="/marketplace">
                <button className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition">
                  Mulai Belanja
                </button>
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Confirmation Modal */}
      {itemToDelete && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setItemToDelete(null)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl max-w-sm w-full border border-gray-100 dark:border-gray-700"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Hapus Item</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">Hapus item ini dari keranjang?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setItemToDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
              >
                Batal
              </button>
              <button 
                onClick={confirmRemoveItem}
                className="flex-1 px-4 py-2.5 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition shadow-md"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}