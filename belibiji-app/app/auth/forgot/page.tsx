'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { forgotPassword } from '@/lib/api/auth';
import styles from './forgot.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    const emailValue = email.trim();
    if (!emailValue) {
      setError('Masukkan email terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(emailValue);
      setInfo(res.message || 'Jika email terdaftar, kami akan mengirim tautan reset.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim tautan reset.');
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
          <h1>Atur ulang akses akun</h1>
          <p>
            Masukkan email yang terdaftar. Kami akan kirim tautan reset yang berlaku
            selama 30 menit.
          </p>
          <div className={styles.callout}>
            <span className={styles.calloutTitle}>Tips cepat</span>
            <span>Periksa inbox dan folder spam setelah mengirim permintaan.</span>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.eyebrow}>Lupa kata sandi</span>
            <h2>Kirim tautan reset</h2>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label className={styles.label} htmlFor="email">
              Email terdaftar
            </label>
            <input
              id="email"
              type="email"
              className={styles.input}
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />

            {error && <p className={styles.error}>{error}</p>}
            {info && <p className={styles.success}>{info}</p>}

            <button className={styles.button} type="submit" disabled={loading}>
              {loading ? 'Mengirim...' : 'Kirim tautan reset'}
            </button>
          </form>

          <div className={styles.footer}>
            <span>Sudah ingat kata sandi?</span>
            <Link href="/auth/login">Masuk</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
