'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
<<<<<<< HEAD
import { useEffect, useMemo, useState, Suspense } from 'react';
=======
import { Suspense, useEffect, useMemo, useState } from 'react';
>>>>>>> develop
import styles from './verify.module.css';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

type VerifyState = 'idle' | 'loading' | 'success' | 'error';

<<<<<<< HEAD
// Inner component that safely uses useSearchParams
function VerifyEmailContent() {
=======
function VerifyEmailPageContent() {
>>>>>>> develop
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const statusParam = searchParams.get('status');
  const messageParam = searchParams.get('message');
  const detailParam = searchParams.get('detail');

  const [status, setStatus] = useState<VerifyState>('idle');
  const [message, setMessage] = useState('Menyiapkan verifikasi...');
  const [detail, setDetail] = useState<string | null>(null);

  const badgeClass = useMemo(() => {
    if (status === 'success') return styles.badgeSuccess;
    if (status === 'error') return styles.badgeError;
    return styles.badgePending;
  }, [status]);

  useEffect(() => {
    if (statusParam === 'success' || statusParam === 'error') {
      const mappedStatus = statusParam === 'success' ? 'success' : 'error';
      setStatus(mappedStatus);
      setMessage(
        messageParam ||
          (mappedStatus === 'success'
            ? 'Email berhasil diverifikasi.'
            : 'Verifikasi gagal.')
      );
      setDetail(
        detailParam ||
          (mappedStatus === 'success'
            ? 'Sekarang Anda bisa masuk dan mulai berbelanja di BeliBiji.'
            : 'Jika token kadaluarsa, kirim ulang dari halaman login.')
      );
      return;
    }

    if (!token) {
      setStatus('error');
      setMessage('Token verifikasi tidak ditemukan.');
      setDetail('Silakan buka ulang tautan verifikasi dari email Anda.');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setMessage('Memverifikasi email Anda...');
    setDetail('Tunggu sebentar, kami sedang memproses token.');

    const verify = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/auth/verify-email?token=${encodeURIComponent(token)}`,
          { method: 'GET' }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || 'Verifikasi gagal.');
        }
        if (cancelled) return;
        setStatus('success');
        setMessage(data.message || 'Email berhasil diverifikasi.');
        setDetail('Sekarang Anda bisa masuk dan mulai berbelanja di BeliBiji.');
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Verifikasi gagal.';
        setStatus('error');
        setMessage(msg);
        setDetail('Jika token kadaluarsa, kirim ulang dari halaman login.');
      }
    };

    verify();

    return () => {
      cancelled = true;
    };
  }, [token, statusParam, messageParam, detailParam]);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.hero}>
          <div className={styles.brand} style={{ fontFamily: 'var(--font-dm-serif)', fontStyle: 'italic' }}>BeliBiji</div>
          <h1 style={{ fontFamily: 'var(--font-dm-serif)' }}>Verifikasi Email</h1>
          <p>Amankan akun Anda sebelum mulai bertransaksi.</p>
        </div>

        <div className={styles.content}>
          <div className={`${styles.statusBadge} ${badgeClass}`}>
            {status === 'loading' ? (
              <span className={styles.spinner} aria-hidden="true" />
            ) : (
              <span className={styles.icon} aria-hidden="true">
                {status === 'success' ? '✓' : '!' }
              </span>
            )}
            <span className={styles.statusText}>
              {status === 'success'
                ? 'Terverifikasi'
                : status === 'error'
                ? 'Gagal'
                : 'Memproses'}
            </span>
          </div>

          <h2 className={styles.title} style={{ fontFamily: 'var(--font-dm-serif)' }}>{message}</h2>
          {detail && <p className={styles.detail}>{detail}</p>}

          <div className={styles.actions}>
            <Link href="/auth/login" className={styles.primaryBtn}>
              Masuk ke Akun
            </Link>
            <Link href="/auth/register" className={styles.secondaryBtn}>
              Buat Akun Baru
            </Link>
          </div>

          <div className={styles.noteBox}>
            <p>
              Jika verifikasi gagal, pastikan Anda membuka tautan terbaru dari email.
              Anda juga bisa mengirim ulang verifikasi dari halaman login.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

<<<<<<< HEAD
// Default export wraps content in Suspense to satisfy Next.js SSR requirements
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#6b7280', fontFamily: 'var(--font-plus-jakarta)' }}>Memuat halaman verifikasi...</p>
      </main>
    }>
      <VerifyEmailContent />
=======
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className={styles.page}>Memuat verifikasi...</main>}>
      <VerifyEmailPageContent />
>>>>>>> develop
    </Suspense>
  );
}
