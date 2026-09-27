"use client";

import { useRouter } from 'next/navigation';
import { addToCart } from '@/lib/cartCookie';
import { useState } from 'react';

interface SeedCardProps {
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(true);
    
    // Parse price number
    const priceNum = priceNumber || parseInt(price.replace(/[^0-9]/g, '')) || 0;
    
    const cartItem = {
      productId,
      name: title,
      price: priceNum,
      qty: 1,
      image,
      category,
    };
    
    try {
      addToCart(cartItem);
      alert(`${title} ditambahkan ke keranjang!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Gagal menambahkan ke keranjang');
    } finally {
      setIsAdding(false);
    }
  };

  const handleGoToCheckout = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push('/cart/checkout');
  };

  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-lg transition duration-200 ease-out hover:-translate-y-1 hover:shadow-2xl cursor-pointer"
    >
      {/* Image Section */}
      <div className="relative h-56 w-full overflow-hidden">
        <img
          src={image}
          alt={title}
          onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
          <p className="text-xs font-bold text-green-700" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>{price}</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-col flex-grow p-5 text-left">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-600 mb-1">Benih Populer</p>
        <h3 className="text-lg font-extrabold text-gray-900 leading-tight" style={{ fontFamily: 'var(--font-dm-serif)' }}>{title}</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{subtitle}</p>

        {/* Action Buttons */}
        <div className="mt-auto flex flex-col gap-2">
          <button
            onClick={handleAddToCart}
            className="w-full rounded-xl bg-yellow-100 py-2.5 text-xs font-bold text-yellow-700 transition hover:bg-yellow-200 active:scale-95"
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
  );
}