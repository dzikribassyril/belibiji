import multer from 'multer';
import prisma from '../config/db.js';
import { certificationError } from '../services/certificationService.js';

export const authorizeSupplierOwner = async (req, res, next) => {
  try {
    const supplier = await prisma.supplier.findUnique({ where: { supplierId: req.params.supplierId } });
    if (!supplier) throw certificationError('Supplier tidak ditemukan.', 404);
    if (supplier.userId !== req.user.userId && req.user.role !== 'ADMIN') throw certificationError('Anda tidak berhak mengakses pengajuan supplier ini.', 403);
    if (req.method !== 'GET' && supplier.verificationStatus !== 'verified') throw certificationError('Supplier harus terverifikasi terlebih dahulu.', 403);
    next();
  } catch (error) { next(error); }
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 32, fieldSize: 16 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype)) return cb(certificationError('Dokumen harus berupa PDF, JPG, atau PNG.'));
    cb(null, true);
  },
}).single('certificateFile');

export const uploadCertificate = (req, res, next) => upload(req, res, (error) => {
  if (!error) return next();
  if (error.code === 'LIMIT_FILE_SIZE') return next(certificationError('Ukuran dokumen maksimal 5 MB.', 413));
  error.statusCode = error.statusCode || 400;
  next(error);
});
