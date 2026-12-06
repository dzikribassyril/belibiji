// Simple in-memory fixed-window rate limiter (tanpa dependency eksternal).
// Untuk satu instance server; di serverless tetap lebih baik daripada tidak sama sekali.

const buckets = new Map();

// Bersihkan entri kadaluarsa secara berkala agar Map tidak tumbuh tanpa batas
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
setInterval(() => {
	const now = Date.now();
	for (const [key, bucket] of buckets) {
		if (bucket.resetAt <= now) buckets.delete(key);
	}
}, CLEANUP_INTERVAL_MS);
if (typeof setInterval.unref === 'function') setInterval.unref();

const rateLimit = ({ windowMs = 60 * 1000, max = 10, message = 'Too many requests, please try again later' } = {}) => {
	return (req, res, next) => {
		const ip = req.ip || req.socket?.remoteAddress || 'unknown';
		const key = `${ip}:${req.baseUrl || req.path}`;
		const now = Date.now();

		let bucket = buckets.get(key);
		if (!bucket || bucket.resetAt <= now) {
			bucket = { count: 0, resetAt: now + windowMs };
			buckets.set(key, bucket);
		}

		bucket.count += 1;

		res.setHeader('RateLimit-Limit', max);
		res.setHeader('RateLimit-Remaining', Math.max(0, max - bucket.count));
		res.setHeader('RateLimit-Reset', Math.ceil((bucket.resetAt - now) / 1000));

		if (bucket.count > max) {
			res.setHeader('Retry-After', Math.ceil((bucket.resetAt - now) / 1000));
			return res.status(429).json({ message });
		}

		return next();
	};
};

export default rateLimit;
