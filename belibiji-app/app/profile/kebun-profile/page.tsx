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
      return 'bg-green-100 text-green-700';
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-700';
    case 'REJECTED':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-600';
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
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 text-sm">Memuat profil supplier…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8">

          {/* ── Top section: avatar + label ── */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
            <div className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-gray-200 shadow">
                <Image
                  src="/asset/belibiji-logo.png"
                  alt="Supplier profile picture placeholder"
                  width={112}
                  height={112}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
              <span
                onClick={() => router.push('/profile/edit-kebun-profile')}
                className="text-yellow-500 font-bold text-lg underline decoration-yellow-400 cursor-pointer hover:text-yellow-600 transition-colors"
              >
                Edit Profil
              </span>
            </div>

            <div className="flex flex-col justify-center">
              <h1 className="text-2xl font-extrabold text-gray-800">
                {profile?.farmName || 'Nama Farm'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {profile?.farmLocation || '—'}
              </p>
              <span
                className={`mt-2 inline-block text-xs font-semibold px-3 py-1 rounded-full w-fit ${statusBadge(profile?.verificationStatus ?? '')}`}
              >
                {profile?.verificationStatus ?? 'PENDING'}
              </span>
            </div>
          </div>

          {/* ── Error banner ── */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ── Read-only profile fields ── */}
          <div className="space-y-5">

            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800">Nama Farm</span>
              <p className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                {profile?.farmName || '—'}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800">Lokasi Farm</span>
              <p className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                {profile?.farmLocation || '—'}
              </p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
