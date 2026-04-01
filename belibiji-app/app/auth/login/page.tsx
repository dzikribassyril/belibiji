import Image from "next/image";
import Link from "next/link";
import styles from "./login.module.css";

export default function LoginPage() {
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

						<div className={styles.inputGroup}>
							<input type="text" placeholder="Nomor HP atau Email" />
							<small>Contoh: 08123456789</small>
						</div>

						<div className={styles.helpLink}>
							<a href="#" className={styles.greenLink}>
								Butuh bantuan?
							</a>
						</div>

						<button type="button" className={styles.btnPrimary} disabled>
							Selanjutnya
						</button>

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
									className={styles.googleIcon}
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

