export const certificationPublicSelect = {
  number: true,
  issuer: true,
  seedClass: true,
  issuedAt: true,
  expiresAt: true,
  lotNumber: true,
  status: true,
  reviewedAt: true,
};

// Documents and internal review notes are never included in public product responses.
export const certificationPrivateSelect = {
  ...certificationPublicSelect,
  documentName: true,
  documentMime: true,
  reviewNotes: true,
  revision: true,
  updatedAt: true,
};

export const certificationError = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });

const readText = (value, label, max, required = true) => {
  if (value === null && !required) return null;
  if (value !== undefined && typeof value !== 'string') throw certificationError(`${label} tidak valid.`);
  const text = (value ?? '').trim();
  if ((required && !text) || text.length > max) throw certificationError(`${label} wajib diisi, maksimal ${max} karakter.`);
  return text || null;
};

const readDate = (value, label, required = true) => {
  if (!required && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw certificationError(`${label} harus berupa tanggal yang valid.`);
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw certificationError(`${label} tidak valid.`);
  return date;
};

export const validateCertificateFile = (file) => {
  if (!file?.buffer?.length || file.buffer.length > 5 * 1024 * 1024) throw certificationError('Dokumen sertifikat wajib diisi dan maksimal 5 MB.');
  const data = file.buffer;
  const valid = (file.mimetype === 'application/pdf' && data.subarray(0, 5).toString() === '%PDF-')
    || (file.mimetype === 'image/png' && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
    || (file.mimetype === 'image/jpeg' && data[0] === 255 && data[1] === 216 && data[2] === 255);
  if (!valid) throw certificationError('Isi dokumen harus sesuai format PDF, JPG, atau PNG.');
};

export const readCertification = (body, file, existing = null) => {
  const fields = ['certificateNumber', 'certificateIssuer', 'certificateSeedClass', 'certificateIssuedAt', 'certificateExpiresAt', 'certificateLotNumber'];
  if (body.hasCertificate === undefined) {
    if (file || fields.some((key) => body[key] !== undefined)) throw certificationError('Pilih apakah produk memiliki sertifikat.');
    return undefined;
  }
  if (![true, false, 'true', 'false'].includes(body.hasCertificate)) throw certificationError('Pilihan kepemilikan sertifikat tidak valid.');
  if (body.hasCertificate === false || body.hasCertificate === 'false') {
    if (file) throw certificationError('Hapus unggahan jika produk tidak memiliki sertifikat.');
    return null;
  }
  const number = readText(body.certificateNumber, 'Nomor sertifikat', 120);
  const issuer = readText(body.certificateIssuer, 'Lembaga penerbit', 200);
  const seedClass = body.certificateSeedClass;
  if (!['BR', 'BP', 'BD'].includes(seedClass)) throw certificationError('Kelas benih wajib dipilih: BR (Biru), BP (Ungu), atau BD (Putih).');
  const issuedAt = readDate(body.certificateIssuedAt, 'Tanggal terbit', false);
  const expiresAt = readDate(body.certificateExpiresAt, 'Masa berlaku', false);
  const lotNumber = readText(body.certificateLotNumber, 'Nomor lot', 120, false);
  if (issuedAt && issuedAt > new Date()) throw certificationError('Tanggal terbit tidak boleh di masa depan.');
  if (issuedAt && expiresAt && expiresAt < issuedAt) throw certificationError('Masa berlaku tidak boleh sebelum tanggal terbit.');
  if (!file && !existing) throw certificationError('Unggah dokumen sertifikat PDF, JPG, atau PNG.');
  if (file) validateCertificateFile(file);
  return {
    number, issuer, seedClass, issuedAt, expiresAt, lotNumber,
    status: 'pending', reviewNotes: null, reviewedAt: null, reviewedById: null,
    ...(file && {
      documentName: file.originalname.replace(/[\x00-\x1f\x7f/\\]/g, '_').slice(0, 200),
      documentMime: file.mimetype,
      documentData: file.buffer,
    }),
  };
};

export const certificationExpired = (certificate) => Boolean(certificate?.expiresAt
  && new Date(certificate.expiresAt).toISOString().slice(0, 10) < new Date().toISOString().slice(0, 10));

export const assertCertificationPublishable = (certificate, status) => {
  if (!['ready', 'out_of_stock'].includes(status) || !certificate) return;
  if (certificate.status !== 'reviewed') throw certificationError('Periksa dokumen sertifikat terlebih dahulu sebelum menayangkan produk.');
  if (certificationExpired(certificate)) throw certificationError('Masa berlaku sertifikat telah berakhir. Minta supplier memperbarui dokumen.');
};

export const resetCertificationReview = {
  status: 'pending', reviewNotes: null, reviewedAt: null, reviewedById: null,
  revision: { increment: 1 },
};

// Serialize certificate edits, admin review and publishing on the same product row.
export const withProductLock = (prisma, productId, action) => prisma.$transaction(async (tx) => {
  await tx.$queryRaw`SELECT product_id FROM products WHERE product_id = ${productId} FOR UPDATE`;
  const product = await tx.product.findUnique({ where: { productId }, include: { certification: { select: certificationPrivateSelect } } });
  if (!product) throw certificationError('Produk tidak ditemukan.', 404);
  return action(tx, product);
});
