"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { matchProductToEducation } from '@/lib/utils/productEducationMatcher';

interface ProductEducationGuideProps {
  productName?: string | null;
  varietyName?: string | null;
  plantType?: string | null;
}

export default function ProductEducationGuide({
  productName,
  varietyName,
  plantType,
}: ProductEducationGuideProps) {
  const matchResult = matchProductToEducation(productName, varietyName, plantType);

  if (!matchResult) return null;

  const { article, isSpecificMatch, plantKeyword, quickGuide } = matchResult;
  const growth = article.growthParameters;

  // Key tip to display
  const proTip = quickGuide?.keyTip || article.keyPoints?.[0];

  return (
    <div className="w-full my-8 bg-gradient-to-br from-emerald-50/70 via-white to-green-50/40 dark:from-gray-800/90 dark:via-gray-800 dark:to-emerald-950/20 border border-emerald-100 dark:border-emerald-800/40 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-100/80 dark:border-gray-700">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 mb-2">
            <span>🌱</span>
            <span>{isSpecificMatch ? `Panduan Khusus ${plantKeyword}` : 'Panduan Persemaian Benih'}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Spesifikasi & Panduan Budidaya
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Panduan agronomi terpercaya untuk memastikan daya kecambah optimal dan mencegah gagal semai.
          </p>
        </div>

        <Link
          href={`/edukasi/${article.id}`}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all shadow-sm hover:shadow-emerald-600/25"
        >
          <span>Baca Panduan Lengkap</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
      </div>

      {/* Growth parameter cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 my-6">
        {/* Suhu */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">🌡️</span> Suhu Ideal
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
            {quickGuide?.temperature || growth?.temperature || '25°C – 32°C'}
          </div>
        </div>

        {/* Kelembapan */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">💧</span> Kelembapan
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
            {quickGuide?.moisture || growth?.soilMoisture || '60% – 70%'}
          </div>
        </div>

        {/* Perkecambahan */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">⏳</span> Waktu Kecambah
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
            {quickGuide?.germination || growth?.germinationDays || '4 – 8 hari'}
          </div>
        </div>

        {/* Kedalaman Tanam */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">📏</span> Kedalaman
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
            {quickGuide?.depth || growth?.plantingDepth || '0.5 – 1.0 cm'}
          </div>
        </div>

        {/* Sinar Matahari */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">☀️</span> Sinar Mentari
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100 line-clamp-2" title={quickGuide?.sunlight || growth?.sunlight}>
            {quickGuide?.sunlight || growth?.sunlight || '6–8 jam/hari'}
          </div>
        </div>

        {/* pH Tanah */}
        <div className="bg-white dark:bg-gray-800/70 p-3.5 rounded-2xl border border-emerald-50 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mb-1.5">
            <span className="text-base">🧪</span> pH Tanah
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
            {quickGuide?.ph || growth?.phLevel || '6.0 – 6.8'}
          </div>
        </div>
      </div>

      {/* Pro-Tip Box */}
      {proTip && (
        <div className="mb-6 flex items-start gap-3 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/50 rounded-2xl p-4">
          <span className="text-xl shrink-0">💡</span>
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
              Pro Agronomy Tip:
            </span>
            <p className="text-sm text-gray-700 dark:text-gray-200 mt-0.5 leading-relaxed">
              {proTip}
            </p>
          </div>
        </div>
      )}

      {/* Article Mini Preview Card */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white dark:bg-gray-800/80 p-4 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="relative w-full md:w-36 h-28 shrink-0 rounded-xl overflow-hidden bg-gray-100">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 150px"
            className="object-cover"
          />
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 text-white backdrop-blur-sm">
            {article.level}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>{article.category}</span>
            <span>•</span>
            <span>⏱️ {article.readTime}</span>
          </div>
          <h4 className="text-base font-bold text-gray-900 dark:text-white line-clamp-1">
            {article.title}
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2 mt-1">
            {article.summary}
          </p>
        </div>

        <Link
          href={`/edukasi/${article.id}`}
          className="w-full md:w-auto shrink-0 inline-flex justify-center items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
        >
          Lihat Artikel
        </Link>
      </div>
    </div>
  );
}
