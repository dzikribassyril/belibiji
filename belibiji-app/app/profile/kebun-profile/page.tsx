'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/app/components/Header';
import { getToken } from '@/lib/api/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface SupplierProfile {
  supplierId: string;
  userId: string;
  farmName: string;
  farmLocation: string;
  verificationStatus: string;
  createdAt: string;
}

function statusBadge(status: string) {
  switch (status?.toUpperCase()) {
    case 'VERIFIED':
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'REJECTED':
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
  }
}

export default function SupplierProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    fetch(`${API_BASE}/api/v1/supply/suppliers/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.message ?? 'Gagal memuat profil supplier.');
        return json.data as SupplierProfile;
      })
      .then((data) => setProfile(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-sans">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Memuat profil supplier…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8">

          {/* ── Top section: farm info ── */}
          <div className="mb-8 flex flex-col items-start gap-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">
                {profile?.farmName || 'Nama Farm'}
              </h1>
              <span
                className={`inline-block text-xs font-semibold px-3 py-1 rounded-full w-fit ${statusBadge(profile?.verificationStatus ?? '')}`}
              >
                {profile?.verificationStatus ?? 'PENDING'}
              </span>
            </div>
            <span
              onClick={() => router.push('/profile/edit-kebun-profile')}
              className="mt-2 text-yellow-500 font-bold text-sm underline decoration-yellow-400 cursor-pointer hover:text-yellow-600 transition-colors"
            >
              Edit Profil
            </span>
          </div>

          {/* ── Error banner ── */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {/* ── Read-only profile fields ── */}
          <div className="space-y-5">

            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">Nama Farm</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.farmName || '—'}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">Lokasi Farm</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.farmLocation || '—'}
              </p>
            </div>

            <div className="pt-6">
              <button
                onClick={() => router.push('/profile/user-profile')}
                className="w-full sm:w-auto border-2 border-yellow-400 text-yellow-600 dark:text-yellow-500 px-8 py-2.5 rounded-full font-bold hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition"
              >
                Kembali ke Profil User
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
