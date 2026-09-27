"use client";

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import EducationCard from '@/app/components/EducationCard';
import { educationArticles } from '@/lib/data/educationData';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EducationDetailPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const articleId = resolvedParams.id;

  const [saved, setSaved] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Find article by id or slug
  const article = educationArticles.find(
    (a) => a.id === articleId || a.slug === articleId
  );

  if (!article) {
    return (
      <div className="bg-green-50 min-h-screen flex flex-col justify-between">
        <Header />
        <div className="max-w-md mx-auto text-center py-20 px-4">
          <div className="text-5xl mb-4">📖</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Materi Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-6">Materi pembelajaran yang Anda cari mungkin telah dipindahkan atau belum tersedia.</p>
          <Link
            href="/edukasi"
            className="inline-block px-6 py-2.5 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 transition"
          >
            Kembali ke Edukasi
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Related articles (same category or others)
  const relatedArticles = educationArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="bg-green-50 min-h-screen font-sans flex flex-col justify-between">
      <Header />

      {/* Breadcrumb & Navigation Bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-center justify-between text-sm">
          <nav className="flex items-center gap-2 text-gray-500 overflow-hidden text-ellipsis whitespace-nowrap">
            <Link href="/" className="hover:text-green-600 transition">Home</Link>
            <span>/</span>
            <Link href="/edukasi" className="hover:text-green-600 transition">Edukasi</Link>
            <span>/</span>
            <span className="text-gray-900 font-semibold truncate max-w-[200px] md:max-w-xs">{article.title}</span>
          </nav>

          <Link
            href="/edukasi"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 hover:text-green-800 bg-green-50 px-3 py-1.5 rounded-full transition"
          >
            ← Kembali
          </Link>
        </div>
      </div>

      {/* Main Article Container */}
      <main className="max-w-4xl mx-auto px-5 py-8 w-full flex-1">
        {/* Article Header Card */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8">
          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
              {article.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
              {article.level}
            </span>
            <span className="text-xs text-gray-400 font-medium">
              ⏱️ {article.readTime}
            </span>
            <span className="text-xs text-gray-400 font-medium">
              • {article.publishedAt}
            </span>
          </div>

          <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-6">
            {article.title}
          </h1>

          {/* Author info & Actions bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <img
                src={article.author.avatar}
                alt={article.author.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-green-400"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/asset/belibiji-logo.png';
                }}
              />
              <div>
                <h4 className="font-bold text-gray-900 text-sm">{article.author.name}</h4>
                <p className="text-xs text-gray-500">{article.author.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSaved(!saved)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
                  saved
                    ? 'bg-yellow-50 text-yellow-800 border-yellow-300'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span>{saved ? '★ Tersimpan' : '☆ Simpan'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition flex items-center gap-1.5"
              >
                <span>🔗 {copied ? 'Tersalin!' : 'Bagikan'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        <div className="relative rounded-3xl overflow-hidden shadow-md mb-8 max-h-[420px] bg-gray-100">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/asset/edukasi.png';
            }}
          />
        </div>

        {/* Key Takeaways Callout Box */}
        {article.keyPoints && article.keyPoints.length > 0 && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 mb-8 shadow-sm">
            <div className="flex items-center gap-2 text-green-900 font-bold text-base mb-3">
              <span className="text-xl">💡</span> Poin Kunci Pembelajaran
            </div>
            <ul className="space-y-2 text-sm text-green-950 font-medium">
              {article.keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-green-600 font-bold mt-0.5">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Step-by-Step Practical Guide */}
        {article.steps && article.steps.length > 0 && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span>📋</span> Langkah-Langkah Praktik Langsung
            </h3>
            <div className="space-y-6">
              {article.steps.map((step) => (
                <div key={step.stepNumber} className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-green-500 text-white font-black flex items-center justify-center text-sm shadow-md shrink-0">
                    {step.stepNumber}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-base mb-1">
                      {step.title}
                    </h4>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full Article Content */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8 prose prose-green max-w-none text-gray-800 text-base leading-relaxed whitespace-pre-line">
          {article.content}
        </div>

        {/* Interactive Completion Banner */}
        <div className="bg-gradient-to-r from-yellow-100 via-green-100 to-emerald-100 rounded-3xl p-6 md:p-8 text-center border border-green-200 mb-12 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {completed ? '🎉 Selamat! Anda Telah Menyelesaikan Materi Ini' : 'Sudah Selesai Mempelajari Materi Ini?'}
          </h3>
          <p className="text-sm text-gray-700 max-w-lg mx-auto mb-5">
            Tandai selesai untuk melacak kemajuan belajar bertani Anda dan terapkan langsung pada benih pilihan Anda di Marketplace.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setCompleted(!completed)}
              className={`px-6 py-2.5 font-bold rounded-full shadow-md transition ${
                completed
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-900 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              {completed ? '✓ Selesai Dipelajari' : 'Tandai Selesai Belajar'}
            </button>
            <Link
              href="/marketplace"
              className="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-green-400 text-white font-bold rounded-full shadow-md hover:brightness-105 transition"
            >
              Cari Benih di Marketplace →
            </Link>
          </div>
        </div>

        {/* Related Articles Section */}
        {relatedArticles.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Materi Terkait Lainnya
              </h3>
              <Link href="/edukasi" className="text-sm font-semibold text-green-700 hover:underline">
                Lihat Semua Panduan →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((rel) => (
                <EducationCard
                  key={rel.id}
                  article={rel}
                  onClick={(id) => router.push(`/edukasi/${id}`)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
