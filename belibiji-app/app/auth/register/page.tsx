'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent, type ChangeEvent } from 'react';
import { signUp } from '@/lib/api/auth';
import styles from './register.module.css';

// Tipe untuk semua field form
interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
  city: string;
  province: string;
}

export default function RegisterPage() {
  const [form, setForm]       = useState<FormData>({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', address: '', city: '', province: '',
  });
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Satu handler untuk semua input — pakai atribut "name" sebagai kunci
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validasi sederhana di frontend sebelum kirim ke backend
    if (form.password !== form.confirmPassword) {
      return setError('Konfirmasi kata sandi tidak cocok.');
    }
    if (form.password.length < 6) {
      return setError('Kata sandi minimal 6 karakter.');
    }

    setLoading(true);
    try {
      // Kirim semua field ke backend — minus confirmPassword
      const res = await signUp({
        name:     form.name.trim(),
        email:    form.email.trim(),
        password: form.password,
        phone:    form.phone.trim(),
        address:  form.address.trim(),
        city:     form.city.trim(),
        province: form.province.trim(),
      });

      setSuccess(res.message || 'Pendaftaran berhasil. Silakan cek email untuk verifikasi.');
      setForm((prev) => ({
        ...prev,
        password: '',
        confirmPassword: '',
      }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.mainContainer}>
        <section className={styles.heroSection}>
          <Image src="/asset/belibiji-logo.png" alt="BeliBiji" width={48} height={48}
            className={styles.heroImage} priority />
          <h1 className="mt-4">
            Mari bekerja sama dengan{' '}
            <span className="text-2xl font-extrabold text-yellow-400">
              Beli<span className="text-green-400">Biji</span>
            </span>
          </h1>
          <p>Menyimpan, Menyebarkan, dan Melestarikan Benih Tumbuhan</p>
        </section>

        <section className={styles.formSection}>
          <div className={styles.registerCard}>
            <div className={styles.topLinks}>
              <Link href="/" className={styles.backLink}>
                Kembali ke Beranda
              </Link>
            </div>
            <h2>Daftar Sekarang</h2>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '1rem' }}>
              Sudah punya akun?{' '}
              <Link href="/auth/login" className={styles.greenLink || ''}>Masuk</Link>
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {/* Setiap input pakai name= yang sama dengan key di FormData */}

              <div className={styles.inputGroup}>
                <label htmlFor="name">Nama Lengkap</label>
                <input id="name" name="name" type="text"
                  placeholder="Rina Sari"
                  value={form.name} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email"
                  placeholder="contoh@email.com"
                  value={form.email} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="password">Kata Sandi</label>
                <input id="password" name="password" type="password"
                  placeholder="Minimal 6 karakter"
                  value={form.password} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">Konfirmasi Kata Sandi</label>
                <input id="confirmPassword" name="confirmPassword" type="password"
                  placeholder="Ulangi kata sandi"
                  value={form.confirmPassword} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="phone">Nomor HP</label>
                <input id="phone" name="phone" type="tel"
                  placeholder="081234567890"
                  value={form.phone} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="address">Alamat</label>
                <input id="address" name="address" type="text"
                  placeholder="Jl. Merdeka No. 10"
                  value={form.address} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="city">Kota</label>
                <input id="city" name="city" type="text"
                  placeholder="Bandung"
                  value={form.city} onChange={handleChange} />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="province">Provinsi</label>
                <input id="province" name="province" type="text"
                  placeholder="Jawa Barat"
                  value={form.province} onChange={handleChange} />
              </div>

              {error && (
                <p style={{ color: '#dc2626', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  {error}
                </p>
              )}
              {success && (
                <p style={{ color: '#16a34a', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  {success}
                </p>
              )}

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading || !!success}
              >
                {loading ? 'Mendaftarkan…' : 'Daftar'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}