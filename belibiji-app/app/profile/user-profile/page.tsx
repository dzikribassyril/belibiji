'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/app/components/Header';
import { getToken, getUser } from '@/lib/api/auth';

// Decode a JWT payload without verifying the signature (verification is backend-only).
// The token is base64url-encoded; we only need the middle "payload" segment.
function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const payloadSegment = token.split('.')[1];
    // base64url → base64 → JSON
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return {};
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  role: string;
  imageUrl?: string;
}

export default function UserProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch profile on mount ──────────────────────────────
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    // Decode the JWT payload client-side (no verification needed here)
    // so we can immediately seed the display with whatever we already know
    // (userId, email) while the full API fetch is in-flight.
    const decoded = decodeJwtPayload(token);

    // Also pull the richer user object that was stored at login time.
    const storedUser = getUser();

    // Seed the profile with the best data we have right now so the page
    // is never blank while loading.
    const seedName  = storedUser?.name  ?? (decoded.name  as string | undefined) ?? '';
    const seedEmail = storedUser?.email ?? (decoded.email as string | undefined) ?? '';

    fetch(`${API_BASE}/api/v1/user`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.message ?? 'Gagal memuat profil.');
        return json.data as UserProfile;
      })
      .then((data) => {
        setProfile(data);
      })
      .catch((err) => {
        // If the API call fails, fall back to the data we decoded/stored
        // so the page still renders something meaningful.
        setProfile({
          userId:   (decoded.userId as string | undefined) ?? storedUser?.id ?? '',
          name:     seedName,
          email:    seedEmail,
          phone:    '',
          address:  '',
          city:     '',
          province: '',
          role:     (decoded.role as string | undefined) ?? 'CUSTOMER',
        });
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  // ── Render ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-sans">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Memuat profil…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8">

          {/* ── Top section: avatar + label ── */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
            {/* Avatar */}
            <div className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-gray-200 dark:border-gray-700 shadow">
                {profile?.imageUrl ? (
                  <img src={profile.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-green-400 text-white font-bold flex items-center justify-center text-4xl">
                    {profile?.name ? profile.name.charAt(0).toUpperCase() : profile?.email?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span
                onClick={() => router.push('/profile/edit-user-profile')}
                className="text-yellow-500 font-bold text-lg underline decoration-yellow-400 cursor-pointer hover:text-yellow-600 transition-colors"
              >
                Edit Profil
              </span>
            </div>

            {/* Welcome text */}
            <div className="flex flex-col justify-center">
              <h1 className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">
                {profile?.name ?? 'Pengguna'}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{profile?.email}</p>
              <span className="mt-2 inline-block bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold px-3 py-1 rounded-full w-fit">
                {profile?.role ?? 'User'}
              </span>
            </div>
          </div>

          {/* ── Error banner ── */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {/* ── Read-only profile fields ── */}
          <div className="space-y-5">
            {/* ── Kebun Profile / Daftar Supplier Link ── */}
            <div
              onClick={() => router.push(profile?.role?.toUpperCase() === 'PETANI' ? '/profile/kebun-profile' : '/supplier/supplier-data')}
              className="mt-6 flex items-center justify-between w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm font-bold text-yellow-600 dark:text-yellow-500 cursor-pointer hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors"
            >
              <span>{profile?.role?.toUpperCase() === 'PETANI' ? 'Profil Kebun' : 'Daftar Jadi Supplier / Profil Kebun'}</span>
              <span>→</span>
            </div>
            <div
              onClick={() => router.push('/profile/change-password')}
              className="mt-3 flex items-center justify-between w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm font-bold text-green-700 dark:text-green-500 cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            >
              <span>Ubah Kata Sandi</span>
              <span>→</span>
            </div>
            {/* Username / Name */}
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">Username</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.name || '—'}
              </p>
            </div>

            {/* E-Mail */}
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">E-Mail</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.email || '—'}
              </p>
            </div>

            {/* Nomor Telpon */}
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">Nomor Telpon</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.phone || '—'}
              </p>
            </div>

            {/* Alamat */}
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200">Alamat</span>
              <p className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                {profile?.address || '—'}
              </p>
            </div>

            

          </div>
        </div>
      </main>
    </div>
  );
}
