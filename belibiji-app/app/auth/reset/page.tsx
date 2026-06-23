'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { resetPassword } from '@/lib/api/auth';
import styles from './reset.module.css';

function ResetPasswordPageContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const hasToken = token.length > 0;

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!hasToken) {
      setError('Token tidak ditemukan. Silakan minta tautan reset baru.');
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError('Lengkapi kata sandi baru dan konfirmasi.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword({ token, newPassword, confirmPassword });
      setSuccess(res.message || 'Kata sandi berhasil diperbarui.');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.hero}>
          <div className={`${styles.brand} flex items-center justify-center gap-3`}>
            <img src="/asset/belibiji-logo.png" alt="BeliBiji" className="w-12 h-12 object-contain" />
            <span className="text-2xl font-extrabold text-yellow-400">
              Beli<span className="text-green-400">Biji</span>
            </span>
          </div>
          <h1>Atur kata sandi baru</h1>
          <p>
            Buat kata sandi baru yang kuat untuk melindungi akun Anda.
          </p>
          <div className={styles.callout}>
            <span className={styles.calloutTitle}>Catatan keamanan</span>
            <span>Gunakan kombinasi huruf besar, kecil, dan angka.</span>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.eyebrow}>Reset kata sandi</span>
            <h2>Perbarui akses</h2>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label className={styles.label} htmlFor="newPassword">
              Kata sandi baru
            </label>
            <input
              id="newPassword"
              type="password"
              className={styles.input}
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
            />

            <label className={styles.label} htmlFor="confirmPassword">
              Konfirmasi kata sandi
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={styles.input}
              placeholder="Ulangi kata sandi"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
            />

            {error && <p className={styles.error}>{error}</p>}
            {success && <p className={styles.success}>{success}</p>}

            <button className={styles.button} type="submit" disabled={loading || !hasToken}>
              {loading ? 'Menyimpan...' : 'Simpan kata sandi'}
            </button>
          </form>

          <div className={styles.footer}>
            <span>Kembali ke</span>
            <Link href="/auth/login">Masuk</Link>
            <span>atau</span>
            <Link href="/auth/forgot">kirim ulang tautan</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className={styles.page}>Memuat...</main>}>
      <ResetPasswordPageContent />
    </Suspense>
  );
}
