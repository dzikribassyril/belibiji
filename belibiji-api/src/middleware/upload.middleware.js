import multer from 'multer';

const storage = multer.memoryStorage(); // Store in memory before uploading to Supabase

// Sanitasi nama file agar aman dipakai sebagai path Supabase
export const sanitizeFileName = (originalname) =>
  `${Date.now()}_${(originalname || 'file')
    .replace(/[\\/]+/g, '_') // strip path traversal
    .replace(/[^\w.\-]+/g, '_')}`;

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

export default upload;