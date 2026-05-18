'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { signIn, saveSession } from '@/lib/api/auth';
import styles from './login.module.css';

export default function LoginPage() {
  const router = useRouter();

  // State untuk menyimpan nilai input dan status UI
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Panggil API → Express akan cek ke Supabase
      const { token, user } = await signIn({ email, password });

      // 2. Simpan token ke localStorage
      saveSession(token, user);

      // 3. Redirect ke halaman utama
      router.push('/');
    } catch (err: unknown) {
      // Kalau gagal (password salah, user tidak ada, dst),
      // tampilkan pesan error dari backend
      setError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageWrapper}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <Image src="/globe.svg" alt="BeliBiji" width={28} height={28} />
            <span>BeliBiji</span>
          </div>
        </header>

        <section className={styles.loginContainer}>
          <div className={styles.loginCard}>
            <div className={styles.cardHeader}>
              <h2>Masuk ke BeliBiji</h2>
              <Link href="/auth/register" className={styles.greenLink}>
                Daftar
              </Link>
            </div>

            {/* Form langsung satu langkah — email + password sekaligus */}
            <form onSubmit={handleSubmit} noValidate>
              <div className={styles.inputGroup}>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className={styles.inputGroup}>
                <input
                  type="password"
                  placeholder="Kata Sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <div className={styles.helpLink}>
                <Link href="/auth/forgot" className={styles.greenLink}>
                  Lupa kata sandi?
                </Link>
              </div>

              {/* Tampilkan pesan error kalau ada */}
              {error && (
                <p style={{ color: '#dc2626', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading || !email || !password}
              >
                {loading ? 'Memproses…' : 'Masuk'}
              </button>
            </form>

            <div className={styles.divider}>
              <span>atau masuk dengan</span>
            </div>

            <div className={styles.socialLogin}>
              <button type="button" className={styles.btnOutline}>
                <Image
                  src="/asset/google-icon.png"
                  alt="Google"
                  width={20}
                  height={20}
                />
                Google
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}