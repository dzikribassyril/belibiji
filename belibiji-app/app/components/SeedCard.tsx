"use client";

import Image from 'next/image';
import type { MouseEventHandler } from 'react';

interface SeedCardProps {
  title: string;
  subtitle: string;
  image: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export default function SeedCard({ title, subtitle, image, onClick }: SeedCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-3xl border border-green-100 bg-white shadow-lg transition duration-200 ease-out hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-yellow-200"
    >
      <div className="relative h-64 w-full overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="space-y-2 p-4 text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-green-600">Benih Populer</p>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
    </button>
  );
}
