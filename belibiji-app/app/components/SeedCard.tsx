"use client";

import { useRouter } from 'next/navigation';
import { addToCart } from '@/lib/cartCookie';
import { useState } from 'react';
import CertificationBadge from './CertificationBadge';
import type { ProductCertification } from '@/lib/certification';

interface SeedCardProps {
  certification?: ProductCertification | null;
  productId?: string;
  title: string;
  subtitle: string;
  image: string;
  price?: string;
  priceNumber?: number;
  category?: string;
  onClick: () => void;
}

export default function SeedCard({
  certification,
  productId = Date.now().toString(),
  title,
  subtitle,
  image,
  price = "Rp 0",
  priceNumber = 0,
  category = "Benih",
  onClick
}: SeedCardProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [buyQty, setBuyQty] = useState(1);

  const [successModal, setSuccessModal] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowAddModal(true);
    setBuyQty(1);
  };

  const executeAddToCart = () => {
    setIsAdding(true);

    // Parse price number
    const priceNum = priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0;

    const cartItem = {
      productId,
      name: title,
      price: priceNum,
      qty: buyQty,
      image,
      category,
    };

    try {
      addToCart(cartItem);
      setShowAddModal(false);
      setSuccessModal(true);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Gagal menambahkan ke keranjang');
    } finally {
      setIsAdding(false);
    }
  };

  const handleGoToCheckout = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowBuyModal(true);
    setBuyQty(1);
  };

  const executeBuyNow = () => {
    const priceNum = priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0;

    const buynowItem = [{
      productId,
      name: title,
      price: priceNum,
      qty: buyQty,
      image,
      category,
    }];

    document.cookie = `belibiji_buynow=${encodeURIComponent(JSON.stringify(buynowItem))}; path=/`;
    router.push('/cart/checkout?mode=buynow');
  };

  return (
    <>
      <div
        onClick={onClick}
        className="group relative flex flex-col overflow-hidden rounded-3xl border border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg transition duration-200 ease-out hover:-translate-y-1 hover:shadow-2xl cursor-pointer"
      >
        {/* Image Section */}
        <div className="relative h-56 w-full overflow-hidden">
          <img
            src={image}
            alt={title}
            onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-grow p-5 text-left">
          {/* <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-600 dark:text-green-400 mb-1">Benih Populer</p> */}
          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight">{title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{subtitle}</p>
          {certification?.status === 'reviewed' && <div className="mb-3"><CertificationBadge certification={certification} publicView showClass /></div>}

          <div className="mt-auto mb-4">
            <span className="text-[22px] font-black font-mono text-green-600 dark:text-green-400">
              {price.toString().toLowerCase().includes('rp') ? price : `Rp ${(priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0).toLocaleString('id-ID')}`}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <button
              onClick={handleAddToCartClick}
              className="w-full rounded-xl border-2 border-green-500 bg-transparent py-2 text-xs font-bold text-green-600 dark:text-green-400 transition hover:bg-green-50 dark:hover:bg-green-900/20 active:scale-95"
            >
              + Keranjang
            </button>

            <button
              onClick={handleGoToCheckout}
              className="w-full rounded-xl bg-green-500 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-green-600 active:scale-95"
            >
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
      {/* Buy Now Modal */}
      {showBuyModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => {
            e.stopPropagation();
            setShowBuyModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 p-6 shadow-2xl flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-3">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Beli Langsung</h3>
              <button onClick={() => setShowBuyModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 font-bold text-xl transition">✕</button>
            </div>

            <div className="flex gap-4 items-center">
              <img src={image} alt={title} className="w-16 h-16 object-cover rounded-xl shadow-sm border border-gray-100 dark:border-gray-700" onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }} />
              <div className="flex-1">
                <p className="font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">{title}</p>
                <p className="text-sm text-green-600 dark:text-green-400 font-bold">Rp {(priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0).toLocaleString('id-ID')}</p>
              </div>
            </div>

            <div className="flex justify-between items-center bg-green-50 dark:bg-gray-700/50 p-4 rounded-2xl border border-green-100 dark:border-gray-600">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Jumlah Beli</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-gray-600 border border-green-200 dark:border-gray-500 shadow-sm flex items-center justify-center font-bold text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-gray-500 transition"
                >
                  −
                </button>
                <span className="font-black text-lg w-8 text-center text-gray-900 dark:text-white">{buyQty}</span>
                <button
                  onClick={() => setBuyQty(buyQty + 1)}
                  className="w-8 h-8 rounded-full bg-white dark:bg-gray-600 border border-green-200 dark:border-gray-500 shadow-sm flex items-center justify-center font-bold text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-gray-500 transition"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center py-2 px-1">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Harga</span>
              <span className="text-xl font-black text-green-600 dark:text-green-400">
                Rp {((priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0) * buyQty).toLocaleString('id-ID')}
              </span>
            </div>

            <button
              onClick={executeBuyNow}
              className="w-full rounded-2xl bg-gradient-to-r from-green-500 to-green-600 py-4 font-bold text-white shadow-lg transition hover:from-green-600 hover:to-green-700 active:scale-95 text-lg mt-2"
            >
              Lanjut ke Pembayaran
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successModal && (
        <div 
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => { e.stopPropagation(); setSuccessModal(false); }}
        >
          <div 
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 p-8 shadow-2xl flex flex-col items-center text-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center text-3xl mb-2">
              ✓
            </div>
            <h3 className="font-black text-gray-900 dark:text-white text-xl">Berhasil Ditambahkan!</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">{title} telah masuk ke keranjang belanja Anda.</p>
            
            <div className="flex w-full gap-3 mt-4">
              <button 
                onClick={(e) => { e.stopPropagation(); setSuccessModal(false); }}
                className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
              >
                Lanjut Belanja
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); router.push('/cart'); }}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-green-500 hover:bg-green-600 transition shadow-md"
              >
                Lihat Keranjang
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add to Cart Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => {
            e.stopPropagation();
            setShowAddModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 p-6 shadow-2xl flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-3">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Tambah ke Keranjang</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 font-bold text-xl transition">✕</button>
            </div>

            <div className="flex gap-4 items-center">
              <img src={image} alt={title} className="w-16 h-16 object-cover rounded-xl shadow-sm border border-gray-100 dark:border-gray-700" onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }} />
              <div className="flex-1">
                <p className="font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">{title}</p>
                <p className="text-sm text-green-600 dark:text-green-400 font-bold">Rp {(priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0).toLocaleString('id-ID')}</p>
              </div>
            </div>

            <div className="flex justify-between items-center bg-yellow-50 dark:bg-gray-700/50 p-4 rounded-2xl border border-yellow-100 dark:border-gray-600">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Jumlah Beli</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-gray-600 border border-yellow-200 dark:border-gray-500 shadow-sm flex items-center justify-center font-bold text-yellow-700 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-gray-500 transition"
                >
                  −
                </button>
                <span className="font-black text-lg w-8 text-center text-gray-900 dark:text-white">{buyQty}</span>
                <button
                  onClick={() => setBuyQty(buyQty + 1)}
                  className="w-8 h-8 rounded-full bg-white dark:bg-gray-600 border border-yellow-200 dark:border-gray-500 shadow-sm flex items-center justify-center font-bold text-yellow-700 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-gray-500 transition"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center py-2 px-1">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Harga</span>
              <span className="text-xl font-black text-yellow-600 dark:text-yellow-500">
                Rp {((priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0) * buyQty).toLocaleString('id-ID')}
              </span>
            </div>

            <button
              onClick={executeAddToCart}
              className="w-full rounded-2xl border-2 border-green-500 bg-transparent py-3.5 font-bold text-green-600 dark:text-green-400 transition hover:bg-green-50 dark:hover:bg-green-900/20 active:scale-95 text-lg mt-2"
            >
              Masukkan Keranjang
            </button>
          </div>
        </div>
      )}
    </>
  );
}
