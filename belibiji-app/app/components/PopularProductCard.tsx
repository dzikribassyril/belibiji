"use client";
import CertificationBadge from './CertificationBadge';
import type { ProductCertification } from '@/lib/certification';

interface PopularProductCardProps {
  certification?: ProductCertification | null;
  title: string;
  subtitle: string;
  image: string;
  price: string;
  totalBought?: number;
  avgRating?: number;
  reviewCount?: number;
  onClick: () => void;
}

const formatRating = (rating?: number) => {
  if (typeof rating !== 'number' || Number.isNaN(rating)) {
    return '-';
  }

  return rating.toFixed(1);
};

const formatCount = (value?: number) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '-';
  }

  return value.toLocaleString('id-ID');
};

export default function PopularProductCard({
  certification,
  title,
  subtitle,
  image,
  price,
  totalBought,
  avgRating,
  reviewCount,
  onClick,
}: PopularProductCardProps) {
  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg transition duration-200 ease-out hover:-translate-y-1 hover:shadow-2xl cursor-pointer"
    >
      <div className="relative h-40 md:h-56 w-full overflow-hidden">
        <img
          src={image}
          alt={title}
          onError={(e) => { e.currentTarget.src = '/asset/placeholder.jpg'; }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-col flex-grow p-4 md:p-5 text-left">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-600 dark:text-green-400 mb-1">Populer</p>
        <h3 className="text-base md:text-lg font-extrabold text-gray-900 dark:text-white leading-tight">{title}</h3>
        <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{subtitle}</p>
        {certification?.status === 'reviewed' && <div className="mb-3"><CertificationBadge certification={certification} publicView showClass /></div>}

        <div className="mt-auto mb-4">
          <span className="text-lg md:text-[22px] font-black font-mono text-green-600 dark:text-green-400">
            {price.toString().toLowerCase().includes('rp') ? price : `Rp ${(parseInt(price.replace(/[^0-9]/g, '')) || 0).toLocaleString('id-ID')}`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Rating</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {formatRating(avgRating)}
              {/* <span className="text-xs font-medium text-gray-400"> ({formatCount(reviewCount)})</span> */}
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Terjual</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {formatCount(totalBought)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
