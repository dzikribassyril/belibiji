"use client";

import React from 'react';
import Link from 'next/link';

export default function CheckoutPage() {
  // Mock data - this will eventually come from your Cart state/API
  const cartItems = [
    { id: 1, name: "Bibit Padi Unggul", price: 45000, qty: 2, img: "🌾" },
    { id: 2, name: "Pupuk Organik Cair", price: 30000, qty: 1, img: "🧴" },
  ];

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const shipping = 15000;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-5">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Shipping Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
              <span className="text-green-500">📍</span> Informasi Pengiriman
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Nama Lengkap" className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none" />
              <input type="text" placeholder="Nomor Telepon" className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none" />
              <textarea placeholder="Alamat Lengkap" className="w-full md:col-span-2 p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none h-24"></textarea>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
              <span className="text-yellow-500">💳</span> Metode Pembayaran
            </h2>
            <div className="flex gap-4">
              <button className="flex-1 border-2 border-green-500 p-4 rounded-xl font-bold text-green-600 bg-green-50">Transfer Bank</button>
              <button className="flex-1 border-2 border-gray-100 p-4 rounded-xl font-bold text-gray-400 hover:border-gray-200">E-Wallet</button>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-green-400 sticky top-5">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Ringkasan Pesanan</h2>
            
            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.img}</span>
                    <div>
                      <p className="font-bold text-gray-800">{item.name}</p>
                      <p className="text-gray-500">{item.qty}x</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-700">Rp {item.price.toLocaleString()}</p>
                </div>
              ))}
            </div>

            <hr className="border-gray-100 mb-4" />
            
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Ongkir</span>
                <span>Rp {shipping.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-extrabold text-gray-800 pt-2">
                <span>Total</span>
                <span className="text-green-500">Rp {(subtotal + shipping).toLocaleString()}</span>
              </div>
            </div>

            <button className="w-full bg-gradient-to-r from-yellow-400 to-green-500 text-white py-4 rounded-full font-bold text-lg hover:brightness-110 transition shadow-md">
              Bayar Sekarang
            </button>
            
            <Link href="/marketplace" className="block text-center mt-4 text-sm text-gray-500 hover:text-green-600 font-medium">
              ← Kembali Belanja
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}