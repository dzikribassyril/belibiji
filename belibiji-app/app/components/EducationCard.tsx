"use client";

import React, { useState } from 'react';
import { EducationArticle } from '@/lib/data/educationData';

interface EducationCardProps {
  article: EducationArticle;
  onClick: (articleId: string) => void;
}

export default function EducationCard({ article, onClick }: EducationCardProps) {
  const [likes, setLikes] = useState(article.likes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiked) {
      setLikes((prev) => prev - 1);
      setIsLiked(false);
    } else {
      setLikes((prev) => prev + 1);
      setIsLiked(true);
    }
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'Pemula':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Pemula
          </span>
        );
      case 'Menengah':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Menengah
          </span>
        );
      case 'Mahir':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Mahir
          </span>
        );
    }
  };

  return (
    <article
      onClick={() => onClick(article.id)}
      className="group relative flex flex-col justify-between bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1"
    >
      {/* Visual Header / Cover Image */}
      <div className="relative h-52 w-full overflow-hidden bg-gray-100">
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            // fallback if remote image fails
            (e.target as HTMLImageElement).src = '/asset/seeds.jpg';
          }}
        />

        {/* Gradient Overlay for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Floating Badges Top */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-center pointer-events-none">
          <span className="px-3 py-1 text-xs font-bold rounded-full bg-white/95 text-green-800 shadow-md backdrop-blur-sm border border-white/50">
            {article.category}
          </span>
          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-black/60 text-white backdrop-blur-md shadow-sm">
            {article.readTime}
          </span>
        </div>

        {/* Floating Author Pill Bottom */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 pointer-events-none">
          <img
            src={article.author.avatar}
            alt={article.author.name}
            className="w-7 h-7 rounded-full object-cover border-2 border-white shadow-sm"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/asset/belibiji-logo.png';
            }}
          />
          <div className="text-white text-xs drop-shadow-sm font-medium">
            <span className="block font-semibold leading-tight">{article.author.name}</span>
            <span className="text-[10px] text-gray-200">{article.author.role}</span>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Level & Date */}
          <div className="flex items-center justify-between gap-2 mb-3">
            {getLevelBadge(article.level)}
            <span className="text-xs text-gray-400 font-medium">
              {article.publishedAt}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-600 transition-colors line-clamp-2 leading-snug mb-2">
            {article.title}
          </h3>

          {/* Summary */}
          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed mb-4">
            {article.summary}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {article.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium text-gray-600 bg-gray-50 hover:bg-green-50 hover:text-green-700 px-2 py-0.5 rounded-md transition"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Interactive Bar */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          {/* Stats: views & likes */}
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1" title="Jumlah Pembaca">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-400">
                <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
              </svg>
              {article.views.toLocaleString('id-ID')}
            </span>

            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1 transition ${
                isLiked ? 'text-red-500 font-semibold' : 'text-gray-400 hover:text-red-400'
              }`}
              title="Sukai panduan ini"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill={isLiked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={isLiked ? "0" : "1.5"}
                className="w-4 h-4"
              >
                <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.16-1.14C6.185 13.9 3.5 11.238 3.5 7.5a4.5 4.5 0 0 1 9 0c0 3.738-2.685 6.4-5.02 8.262-.35.28-.68.513-1.002.72l-.025.016a.75.75 0 0 1-.6.017Z" />
              </svg>
              {likes}
            </button>
          </div>

          {/* Action Link / Button */}
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 group-hover:text-green-800 transition">
            Baca Panduan
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-3.5 h-3.5 transform transition-transform duration-300 group-hover:translate-x-1"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
