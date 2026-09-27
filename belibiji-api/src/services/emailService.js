import nodemailer from 'nodemailer';

const smtpHost = process.env.EMAIL_HOST;
const smtpPort = Number(process.env.EMAIL_PORT || 587);
const smtpUser = process.env.EMAIL_USER;
const smtpPass = process.env.EMAIL_PASS;
const appBaseUrl = process.env.BASE_URL || process.env.BASE_URL_NGROK || 'http://localhost:5000';
const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

const transporter = nodemailer.createTransport({
	host: smtpHost,
	port: smtpPort,
	secure: smtpPort === 465,
	auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
});

export async function sendVerificationEmail(toEmail, token) {
	if (!smtpHost || !smtpUser || !smtpPass) {
		throw new Error('Email config missing. Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS.');
	}

	const verifyUrl = new URL('/api/v1/auth/verify-email', appBaseUrl);
	verifyUrl.searchParams.set('token', token);

	const html = `
		<p>Halo!</p>
		<p>Silakan verifikasi akun Anda dengan klik tautan berikut:</p>
		<p><a href="${verifyUrl.toString()}">Verifikasi Email</a></p>
		<p>Tautan ini berlaku selama 24 jam.</p>
	`;

	const text = `Verifikasi email Anda: ${verifyUrl.toString()} (berlaku 24 jam).`;

	await transporter.sendMail({
		from: `"BeliBiji" <${smtpUser}>`,
		to: toEmail,
		subject: 'Verifikasi Email BeliBiji',
		text,
		html,
	});
}

export async function sendPasswordResetEmail(toEmail, token) {
	if (!smtpHost || !smtpUser || !smtpPass) {
		throw new Error('Email config missing. Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS.');
	}

	const resetUrl = new URL('/auth/reset', frontendBaseUrl);
	resetUrl.searchParams.set('token', token);

	const html = `
		<p>Halo!</p>
		<p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.</p>
		<p><a href="${resetUrl.toString()}">Reset Password</a></p>
		<p>Jika Anda tidak meminta ini, abaikan email ini.</p>
		<p>Tautan ini berlaku selama 30 menit.</p>
	`;

	const text = `Reset password Anda: ${resetUrl.toString()} (berlaku 30 menit).`;

	await transporter.sendMail({
		from: `"BeliBiji" <${smtpUser}>`,
		to: toEmail,
		subject: 'Reset Password BeliBiji',
		text,
		html,
	});
}
