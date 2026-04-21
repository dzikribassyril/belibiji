'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ChangeEvent } from 'react';
import Header from '@/app/components/Header';
import { getToken } from '@/lib/api/auth';
import ConfirmDialog from '@/app/components/ConfirmDialog';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface SupplierProfile {
  supplierId: string;
  userId: string;
  farmName: string;
  farmLocation: string;
  verificationStatus: string;
  createdAt: string;
}

interface FormState {
  farmName: string;
  farmLocation: string;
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

export default function EditKebunProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [form, setForm] = useState<FormState>({ farmName: '', farmLocation: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // ── Fetch supplier profile on mount ────────────────────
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
        if (!res.ok) throw new Error(json.message ?? 'Gagal memuat profil kebun.');
        return json.data as SupplierProfile;
      })
      .then((data) => {
        setProfile(data);
        setForm({
          farmName:     data.farmName     ?? '',
          farmLocation: data.farmLocation ?? '',
        });
      })
      .catch((err) => setError(err.message))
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

    try {
      const res = await fetch(`${API_BASE}/api/v1/supply/suppliers/${profile?.supplierId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          farmName:     form.farmName.trim(),
          farmLocation: form.farmLocation.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? 'Gagal menyimpan perubahan.');

      setProfile(json.data);
      setSuccess('Profil kebun berhasil diperbarui!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  }

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="flex items-center justify-center py-24">
          <p className="text-gray-500 text-sm">Memuat profil kebun…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8">

          {/* ── Top section: avatar + farm name/status ── */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
            <div className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-gray-200 shadow">
                <Image
                  src="/asset/belibiji-logo.png"
                  alt="Farm profile picture placeholder"
                  width={112}
                  height={112}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <h1 className="text-2xl font-extrabold text-gray-800">
                {profile?.farmName || 'Nama Kebun'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {profile?.farmLocation || '—'}
              </p>
              <span className={`mt-2 inline-block text-xs font-semibold px-3 py-1 rounded-full w-fit ${statusBadge(profile?.verificationStatus ?? '')}`}>
                {profile?.verificationStatus ?? 'PENDING'}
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
          <form noValidate className="space-y-5">

            <div className="flex flex-col gap-1.5">
              <label htmlFor="farmName" className="font-bold text-gray-800">
                Nama Kebun / Petani
              </label>
              <input
                id="farmName"
                name="farmName"
                type="text"
                value={form.farmName}
                onChange={handleChange}
                placeholder="Contoh: Kebun Berkah Jatinangor"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="farmLocation" className="font-bold text-gray-800">
                Lokasi Kebun
              </label>
              <input
                id="farmLocation"
                name="farmLocation"
                type="text"
                value={form.farmLocation}
                onChange={handleChange}
                placeholder="Contoh: Sumedang, Jawa Barat"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => router.push('/profile/kebun-profile')}
                className="w-full sm:w-auto border-2 border-yellow-400 text-yellow-600 px-8 py-2.5 rounded-full font-bold hover:bg-yellow-50 transition"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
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
