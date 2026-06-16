'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import Header from '@/app/components/Header';
import { getToken, getUser, clearSession } from '@/lib/api/auth';
import ConfirmDialog from '@/app/components/ConfirmDialog';

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const payloadSegment = token.split('.')[1];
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  // ── Fetch profile on mount ──────────────────────────────
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    const decoded = decodeJwtPayload(token);
    const storedUser = getUser();

    const seedName = storedUser?.name ?? (decoded.name as string | undefined) ?? '';
    const seedEmail = storedUser?.email ?? (decoded.email as string | undefined) ?? '';

    setForm((prev) => ({
      ...prev,
      name: seedName,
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
          name: data.name ?? '',
          email: data.email ?? '',
          password: '',
          confirmPassword: '',
          phone: data.phone ?? '',
          address: data.address ?? '',
        });
      })
      .catch((err) => {
        setProfile({
          userId: (decoded.userId as string | undefined) ?? storedUser?.id ?? '',
          name: seedName,
          email: seedEmail,
          phone: '',
          address: '',
          city: '',
          province: '',
          role: (decoded.role as string | undefined) ?? 'CUSTOMER',
        });
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  // ── Handlers ────────────────────────────────────────────
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    if (name === 'phone') {
      const onlyNums = value.replace(/[^0-9]/g, '');
      setForm((prev) => ({ ...prev, [name]: onlyNums }));
      return;
    }
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'confirmPassword' || name === 'password') {
        const pw = name === 'password' ? value : prev.password;
        const cpw = name === 'confirmPassword' ? value : prev.confirmPassword;
        setPasswordMismatch(cpw.length > 0 && pw !== cpw);
      }
      return updated;
    });
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    setSaving(true);

    const token = getToken();
    if (!token) { router.replace('/auth/login'); return; }

    const formData = new FormData();
    if (form.name.trim()) formData.append('name', form.name.trim());
    if (form.email.trim()) formData.append('email', form.email.trim());
    if (form.phone.trim()) formData.append('phone', form.phone.trim());
    if (form.address.trim()) formData.append('address', form.address.trim());
    if (form.password.trim()) formData.append('password', form.password.trim());
    if (imageFile) formData.append('imageFile', imageFile);

    try {
      const res = await fetch(`${API_BASE}/api/v1/user`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? 'Gagal menyimpan perubahan.');

      const stored = getUser();
      if (stored) {
        localStorage.setItem(
          'belibiji_user',
          JSON.stringify({ ...stored, name: json.data.name, email: json.data.email, imageUrl: json.data.imageUrl }),
        );
      }

      setProfile(json.data);
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setSuccess('Profil berhasil diperbarui!');

      setTimeout(() => {
        router.push('/profile/user-profile');
      }, 1000);

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    const token = getToken();
    try {
      const res = await fetch(`${API_BASE}/api/v1/user`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Gagal menghapus akun.');

      clearSession();
      window.location.href = '/';
    } catch (err: any) {
      setError(err.message);
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  // ── Render ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Memuat profil…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8">

          {/* ── Top section: avatar + name/role ── */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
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
            </div>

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

          {/* ── Feedback banners ── */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-5 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 text-sm text-green-700 dark:text-green-400">
              {success}
            </div>
          )}

          {/* ── Edit form ── */}
          <form noValidate className="space-y-5">

            {/* Foto Profil */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="imageFile" className="font-bold text-gray-800 dark:text-gray-200">
                Ubah Foto Profil
              </label>
              <input
                id="imageFile"
                name="imageFile"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setImageFile(e.target.files[0]);
                  }
                }}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 dark:bg-gray-700 dark:text-gray-200 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-50 dark:file:bg-yellow-900/30 file:text-yellow-700 dark:file:text-yellow-500 hover:file:bg-yellow-100 dark:hover:file:bg-yellow-900/50"
              />
            </div>

            {/* Username / Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="font-bold text-gray-800 dark:text-gray-200">
                Username
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama pengguna"
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* E-Mail */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-bold text-gray-800 dark:text-gray-200">
                E-Mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="email@contoh.com"
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* Password & Konfirmasi - side by side */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label htmlFor="password" className="font-bold text-gray-800 dark:text-gray-200">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Kosongkan jika tidak ingin mengubah"
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <label htmlFor="confirmPassword" className="font-bold text-gray-800 dark:text-gray-200">
                  Konfirmasi Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Ulangi password baru"
                  className={`w-full rounded-md border px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300 ${
                    passwordMismatch
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {passwordMismatch && (
                  <p className="text-xs text-red-500">Password tidak sama.</p>
                )}
              </div>
            </div>

            {/* Nomor Telpon */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="font-bold text-gray-800 dark:text-gray-200">
                Nomor Telpon
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="081234567890"
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            {/* Alamat */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="address" className="font-bold text-gray-800 dark:text-gray-200">
                Alamat
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={form.address}
                onChange={handleChange}
                placeholder="Jl. Merdeka No. 10"
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-300"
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
                  if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim()) {
                    setError('Nama, Email, Nomor Telpon, dan Alamat tidak boleh kosong.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!emailRegex.test(form.email.trim())) {
                    setError('Format email tidak valid. Contoh: nama@email.com');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  if (form.phone.length < 9) {
                    setError('Nomor telepon tidak valid. Minimal 9 digit.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  if (form.password && form.password !== form.confirmPassword) {
                    setError('Password dan konfirmasi password tidak sama.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  setError(null);
                  setShowConfirm(true);
                }}
                disabled={saving || passwordMismatch}
                className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 to-green-400 text-white font-bold px-8 py-2.5 rounded-full hover:brightness-105 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
              </button>
            </div>

            {/* Delete Account */}
            <div className="pt-8 border-t border-gray-100 dark:border-gray-700 mt-8">
              <h3 className="text-red-600 dark:text-red-500 font-bold mb-2">HAPUS AKUN</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Menghapus akun akan menghilangkan semua data profil dan histori transaksimu secara permanen.</p>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
                className="w-full sm:w-auto border-2 border-red-500 text-red-600 dark:text-red-500 px-6 py-2 rounded-full font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition text-sm disabled:opacity-50"
              >
                {deleting ? 'Menghapus...' : 'Hapus Akun Saya'}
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

      {showDeleteConfirm && (
        <ConfirmDialog
          message="PERINGATAN: Apakah kamu yakin ingin MENGHAPUS AKUN ini secara permanen? Tindakan ini tidak dapat dibatalkan!"
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}