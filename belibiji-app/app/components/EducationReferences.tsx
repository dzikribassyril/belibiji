"use client";

import React from 'react';
import { EducationArticle } from '@/lib/data/educationData';

interface EducationReferencesProps {
  article: EducationArticle;
}

export default function EducationReferences({ article }: EducationReferencesProps) {
  // Generate YouTube search query based on article title
  const youtubeQuery = encodeURIComponent(`cara menanam semai ${article.title.replace(/Panduan|Lengkap|Teknik|Menanam|Biji/gi, '').trim()}`);
  const youtubeUrl = `https://www.youtube.com/results?search_query=${youtubeQuery}`;

  // Generate Google Scholar / Litbang research query
  const scholarQuery = encodeURIComponent(`budidaya benih persemaian ${article.title.replace(/Panduan|Lengkap|Teknik/gi, '').trim()} balitbangtan`);
  const researchUrl = `https://scholar.google.com/scholar?q=${scholarQuery}`;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span>🔗</span> Referensi &amp; Sumber Informasi Terkait
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Perdalam pemahaman teknis dengan video panduan praktis dan rujukan ilmiah terpercaya
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-2">
        {/* YouTube Video Reference Button */}
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 hover:bg-red-100/80 dark:hover:bg-red-900/50 hover:shadow-md transition-all duration-200"
        >
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-red-900 dark:text-red-300 truncate group-hover:underline">
              Video Tutorial YouTube
            </span>
            <span className="text-[11px] text-red-700/80 dark:text-red-400 truncate block">
              Tonton Praktik Semai &amp; Perawatan ↗
            </span>
          </div>
        </a>

        {/* Research / Journal Reference Button */}
        <a
          href={researchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 hover:shadow-md transition-all duration-200"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-blue-900 dark:text-blue-300 truncate group-hover:underline">
              Jurnal &amp; Litbang Pertanian
            </span>
            <span className="text-[11px] text-blue-700/80 dark:text-blue-400 truncate block">
              Rujukan Ilmiah Agronomi ↗
            </span>
          </div>
        </a>

        {/* Good Agricultural Practice / Standards Button */}
        <a
          href="https://tanamanpangan.pertanian.go.id"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 hover:shadow-md transition-all duration-200"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-emerald-900 dark:text-emerald-300 truncate group-hover:underline">
              Pedoman Standar Teknis
            </span>
            <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400 truncate block">
              Kementerian Pertanian RI ↗
            </span>
          </div>
        </a>
      </div>
    </div>
  );
}
