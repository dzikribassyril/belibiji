import nodemailer from 'nodemailer';

const smtpHost = process.env.EMAIL_HOST;
const smtpPort = Number(process.env.EMAIL_PORT || 587);
const smtpUser = process.env.EMAIL_USER;
const smtpPass = process.env.EMAIL_PASS;
const appBaseUrl = 'http://localhost:5000';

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
