import Image from "next/image";
import Link from "next/link";
import styles from "./register.module.css";

export default function RegisterPage() {
  return (
    <main className={styles.page}>
      <div className={styles.mainContainer}>
        <section className={styles.heroSection}>
          <Image
            src="/globe.svg"
            alt="BeliBiji Illustration"
            width={220}
            height={220}
            className={styles.heroImage}
            priority
          />
          <h1>Mari bekerja sama dengan BeliBiji</h1>
          <p>Menyimpan, Menyebarkan, dan Melestarikan Benih Tumbuhan</p>
        </section>

        <section className={styles.formSection}>
          <div className={styles.registerCard}>
            <h2>Daftar Sekarang</h2>
            <p className={styles.loginText}>
              Sudah punya akun BeliBiji? <Link href="/auth/login">Masuk</Link>
            </p>

            <button type="button" className={styles.googleBtn}>
              <Image
                src="/asset/google-icon.png"
                alt="Google"
                width={20}
                height={20}
                className={styles.googleIconImage}
              />
              Google
            </button>

            <div className={styles.separator}>
              <span>atau</span>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="emailOrPhone">Nomor HP atau E-mail</label>
              <input
                id="emailOrPhone"
                type="text"
                placeholder="Contoh: example@email.com"
              />
            </div>

            <button type="button" className={styles.submitBtn} disabled>
              Daftar
            </button>

            <p className={styles.terms}>
              Dengan mendaftar, saya menyetujui <br />
              <span>Syarat & Ketentuan</span> serta <span>Kebijakan Privasi BeliBiji</span>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
