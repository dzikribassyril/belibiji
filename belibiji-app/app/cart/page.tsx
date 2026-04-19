"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
  img: string;
  category: string;
}

export default function CartPage() {
  // Inisialisasi data mock (nantinya diambil dari LocalStorage atau API)
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { id: 1, name: "Bibit Padi Unggul", price: 45000, qty: 2, img: "🌾", category: "Benih" },
    { id: 2, name: "Pupuk Organik Cair", price: 30000, qty: 1, img: "🧴", category: "Nutrisi" },
  ]);

  // Fungsi Tambah/Kurang Qty
  const updateQty = (id: number, delta: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id 
          ? { ...item, qty: Math.max(1, item.qty + delta) } 
          : item
      )
    );
  };

  // Fungsi Hapus Item
  const removeItem = (id: number) => {
    if (confirm("Hapus item ini dari keranjang?")) {
      setCartItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header />
      
      <main className="flex-grow py-10 px-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-black text-gray-800 mb-8 flex items-center gap-3">
            <span className="bg-white p-2 rounded-2xl shadow-sm text-2xl">🛒</span> Keranjang Belanja
          </h1>

          {cartItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Daftar Item (Kiri) */}
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 transition hover:shadow-md">
                    {/* Gambar/Emoji */}
                    <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center text-4xl">
                      {item.img}
                    </div>
                    
                    {/* Detail */}
                    <div className="flex-grow">
                      <p className="text-xs font-bold text-green-600 uppercase tracking-wider">{item.category}</p>
                      <h3 className="font-bold text-gray-800 text-lg">{item.name}</h3>
                      <p className="text-green-700 font-black">Rp {item.price.toLocaleString('id-ID')}</p>
                    </div>

                    {/* Kontrol Qty */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center bg-gray-50 rounded-full border border-gray-200 p-1">
                        <button 
                          onClick={() => updateQty(item.id, -1)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm hover:bg-red-50 hover:text-red-500 transition font-bold"
                        >
                          -
                        </button>
                        <span className="px-4 font-bold text-gray-700">{item.qty}</span>
                        <button 
                          onClick={() => updateQty(item.id, 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm hover:bg-green-50 hover:text-green-600 transition font-bold"
                        >
                          +
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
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
                <div className="bg-white p-6 rounded-3xl shadow-xl border-2 border-green-400 sticky top-5">
                  <h2 className="text-xl font-bold mb-6 text-gray-800">Total Harga</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-500">
                      <span>Total Item</span>
                      <span className="font-bold text-gray-800">{cartItems.reduce((a, b) => a + b.qty, 0)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-black text-gray-800 pt-3 border-t">
                      <span>Subtotal</span>
                      <span className="text-green-600">Rp {subtotal.toLocaleString('id-ID')}</span>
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
            <div className="bg-white rounded-3xl p-20 text-center border-2 border-dashed border-gray-200">
              <div className="text-6xl mb-4">🪴</div>
              <h2 className="text-2xl font-bold text-gray-800">Keranjangmu masih kosong</h2>
              <p className="text-gray-500 mt-2 mb-8">Yuk, cari benih unggul untuk lahanmu sekarang!</p>
              <Link href="/marketplace">
                <button className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition">
                  Mulai Belanja
                </button>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}