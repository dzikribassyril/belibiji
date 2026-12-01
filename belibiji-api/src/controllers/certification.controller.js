import prisma from '../config/db.js';
import { certificationError, certificationExpired, certificationPrivateSelect, withProductLock } from '../services/certificationService.js';

export const getProductCertification = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { productId: req.params.productId }, select: { productId: true, certification: { select: certificationPrivateSelect } } });
    if (!product) throw certificationError('Produk tidak ditemukan.', 404);
    res.json({ data: product.certification });
  } catch (error) { next(error); }
};

export const reviewProductCertification = async (req, res, next) => {
  try {
    const { status, reviewNotes = '', revision } = req.body;
    if (!['reviewed', 'needs_revision'].includes(status)) throw certificationError('Status pemeriksaan tidak valid.');
    if (typeof reviewNotes !== 'string' || reviewNotes.trim().length > 2000) throw certificationError('Catatan pemeriksaan maksimal 2.000 karakter.');
    if (status === 'needs_revision' && !reviewNotes.trim()) throw certificationError('Tuliskan catatan perbaikan untuk supplier.');
    if (!Number.isInteger(revision) || revision < 1) throw certificationError('Versi dokumen tidak valid. Muat ulang halaman.');
    const result = await withProductLock(prisma, req.params.productId, async (tx, product) => {
      if (!product.certification) throw certificationError('Produk belum memiliki dokumen sertifikat.');
      if (product.certification.revision !== revision) throw certificationError('Dokumen telah berubah. Muat ulang dan periksa versi terbaru.', 409);
      if (status === 'reviewed' && certificationExpired(product.certification)) throw certificationError('Masa berlaku sertifikat telah berakhir. Minta perbaikan dokumen.');
      const certificate = await tx.productCertification.update({
        where: { productId: product.productId },
        data: { status, reviewNotes: reviewNotes.trim() || null, reviewedAt: new Date(), reviewedById: req.user.userId, revision: { increment: 1 } },
        select: certificationPrivateSelect,
      });
      if (status === 'needs_revision' && ['ready', 'out_of_stock'].includes(product.status)) {
        await tx.product.update({ where: { productId: product.productId }, data: { status: 'requested' } });
      }
      return certificate;
    });
    res.json({ message: 'Pemeriksaan dokumen tersimpan.', data: result });
  } catch (error) { next(error); }
};

export const downloadCertificate = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { productId: req.params.productId }, select: { supplierId: true } });
    if (!product) throw certificationError('Produk tidak ditemukan.', 404);
    if (req.params.supplierId && product.supplierId !== req.params.supplierId) throw certificationError('Produk bukan milik supplier ini.', 403);
    const certificate = await prisma.productCertification.findUnique({ where: { productId: req.params.productId }, select: { documentData: true, documentName: true, documentMime: true } });
    if (!certificate) throw certificationError('Dokumen tidak ditemukan.', 404);
    res.set({ 'Content-Type': certificate.documentMime, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `attachment; filename="sertifikat.${certificate.documentMime === 'application/pdf' ? 'pdf' : certificate.documentMime === 'image/png' ? 'png' : 'jpg'}"; filename*=UTF-8''${encodeURIComponent(certificate.documentName)}` });
    res.send(Buffer.from(certificate.documentData));
  } catch (error) { next(error); }
};
