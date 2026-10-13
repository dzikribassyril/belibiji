"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

interface ReviewImageGalleryProps {
  images: string[];
}

export default function ReviewImageGallery({ images }: ReviewImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight' && activeIdx !== null) {
        setActiveIdx((prev) => (prev !== null ? (prev + 1) % images.length : null));
      }
      if (e.key === 'ArrowLeft' && activeIdx !== null) {
        setActiveIdx((prev) => (prev !== null ? (prev - 1 + images.length) % images.length : null));
      }
    };

    if (activeIdx !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIdx, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <div className="mt-3">
      {/* Thumbnails row */}
      <div className="flex flex-wrap gap-2.5">
        {images.map((imgUrl, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className="group relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md"
          >
            <img
              src={imgUrl}
              alt={`Foto ulasan ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/asset/edukasi.png';
              }}
            />
            {/* Hover overlay hint */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors">
              <span className="opacity-0 group-hover:opacity-100 text-white text-xs drop-shadow-md">🔍</span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeIdx !== null && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 transition-all"
          onClick={() => setActiveIdx(null)}
        >
          {/* Close Button */}
          <button
            onClick={() => setActiveIdx(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xl transition-all cursor-pointer z-10"
            title="Tutup (Esc)"
          >
            ✕
          </button>

          {/* Image index counter */}
          <div className="absolute top-6 left-6 px-3 py-1 rounded-full bg-black/50 text-white text-xs font-semibold backdrop-blur-xs">
            {activeIdx + 1} / {images.length} Foto
          </div>

          {/* Prev Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev !== null ? (prev - 1 + images.length) % images.length : 0));
              }}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center text-2xl transition cursor-pointer z-10"
              title="Foto Sebelumnya (←)"
            >
              ‹
            </button>
          )}

          {/* Main Display Image */}
          <div
            className="relative max-w-4xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[activeIdx]}
              alt={`Foto ulasan ${activeIdx + 1}`}
              className="max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/asset/edukasi.png';
              }}
            />
          </div>

          {/* Next Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev !== null ? (prev + 1) % images.length : 0));
              }}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center text-2xl transition cursor-pointer z-10"
              title="Foto Selanjutnya (→)"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
