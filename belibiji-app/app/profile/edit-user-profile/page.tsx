'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import Header from '@/app/components/Header';
import { getToken, getUser } from '@/lib/api/auth';
import ConfirmDialog from '@/app/components/ConfirmDialog';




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
}

interface FormState {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
}

export default function EditUserProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // ── Fetch profile on mount ──────────────────────────────
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    // Decode the JWT payload client-side (no verification needed here)
    // so we can immediately pre-fill the form with whatever we already know
    // (userId, email) while the full API fetch is in-flight.
    const decoded = decodeJwtPayload(token);

    // Also pull the richer user object that was stored at login time.
    const storedUser = getUser();

    // Seed the form with the best data we have right now so inputs are
    // never blank while loading.
    const seedName  = storedUser?.name  ?? (decoded.name  as string | undefined) ?? '';
    const seedEmail = storedUser?.email ?? (decoded.email as string | undefined) ?? '';

    setForm((prev) => ({
      ...prev,
      name:  seedName,
      email: seedEmail,
    }));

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
        setForm({
          name:     data.name    ?? '',
          email:    data.email   ?? '',
          password: '',
          confirmPassword: '',
          phone:    data.phone   ?? '',
          address:  data.address ?? '',
        });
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

  // ── Handlers ────────────────────────────────────────────
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    setSaving(true);

    const token = getToken();
    if (!token) { router.replace('/auth/login'); return; }

    // Only include password if user typed one
    const body: Record<string, string> = {
      name:    form.name.trim(),
      email:   form.email.trim(),
      phone:   form.phone.trim(),
      address: form.address.trim(),
    };
    if (form.password.trim()) body.password = form.password.trim();

    try {
      const res = await fetch(`${API_BASE}/api/v1/user`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? 'Gagal menyimpan perubahan.');

      // Refresh the stored user so the profile page reflects the new name/email
      const stored = getUser();
      if (stored) {
        localStorage.setItem(
          'belibiji_user',
          JSON.stringify({ ...stored, name: json.data.name, email: json.data.email }),
        );
      }

      setProfile(json.data);
      setForm((prev) => ({ ...prev, password: '', confirmPassword: ''  }));
      setSuccess('Profil berhasil diperbarui!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  }

  // ── Render ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 text-sm">Memuat profil…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8">

          {/* ── Top section: avatar + name/role (no Edit Profil link) ── */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
            {/* Avatar */}
            <div className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-gray-200 shadow">
                <Image
                  src="/asset/belibiji-logo.png"
                  alt="Profile picture placeholder"
                  width={112}
                  height={112}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
            </div>

            {/* Welcome text */}
            <div className="flex flex-col justify-center">
              <h1 className="text-2xl font-extrabold text-gray-800">
                {profile?.name ?? 'Pengguna'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">{profile?.email}</p>
              <span className="mt-2 inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full w-fit">
                {profile?.role ?? 'User'}
              </span>
            </div>
          </div>

          {/* ── Feedback banners ── */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-5 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* ── Edit form ── */}
          <form  noValidate className="space-y-5">

            {/* Username / Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="font-bold text-gray-800">
                Username
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama pengguna"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* E-Mail */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-bold text-gray-800">
                E-Mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="email@contoh.com"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="font-bold text-gray-800">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Kosongkan jika tidak ingin mengubah"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirmPassword" className="font-bold text-gray-800">
                Konfirmasi Password
               </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi password baru"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-300"
  />
</div>
            {/* Nomor Telpon */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="font-bold text-gray-800">
                Nomor Telpon
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="081234567890"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* Alamat */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="address" className="font-bold text-gray-800">
                Alamat
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={form.address}
                onChange={handleChange}
                placeholder="Jl. Merdeka No. 10"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* Submit */}
            <div className="pt-2 flex gap-3">
  <button
    type="button"
    onClick={() => router.push('/profile/user-profile')}
    className="w-full sm:w-auto border-2 border-yellow-400 text-yellow-600 px-8 py-2.5 rounded-full font-bold hover:bg-yellow-50 transition"
  >
    Kembali
  </button>
  <button
    type="button"
    onClick={() => {
      if (form.password && form.password !== form.confirmPassword) {
        setError('Password dan konfirmasi password tidak sama.');
        return;
      }
      setError(null);
      setShowConfirm(true);
    }}
    disabled={saving}
    className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 to-green-400 text-white font-bold px-8 py-2.5 rounded-full hover:brightness-105 transition disabled:opacity-60 disabled:cursor-not-allowed"
  >
    {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
  </button>
</div>

          </form>
        </div>
      </main>

      {showConfirm && (
    <ConfirmDialog
      message="Apakah kamu yakin ingin menyimpan perubahan?"
     onConfirm={() => {
       setShowConfirm(false);
       handleSubmit();
     }}
      onCancel={() => setShowConfirm(false)}
    />
  )}
    </div>
  );
}