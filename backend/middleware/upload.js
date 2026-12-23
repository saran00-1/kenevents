import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { persistImage } from '../utils/storage.js';

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(String(file.originalname || '')).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  if (ALLOWED_EXTS.has(ext) && ALLOWED_MIMES.has(mime)) {
    return cb(null, true);
  }
  const err = new Error('Only JPG, PNG, WebP, and GIF image files are allowed');
  err.status = 400;
  cb(err, false);
};

// Memory storage avoids writing temp files to ephemeral Railway containers.
// Verified buffers are persisted to Supabase Storage (prod) or backend/uploads/ (dev).
export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024,
    files: 8,
  },
});

function hasValidImageMagicBytes(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // GIF: GIF8
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return true;
  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return true;
  }
  return false;
}

export async function verifyUploadedImages(req, res, next) {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);
  else if (req.files && typeof req.files === 'object') {
    for (const group of Object.values(req.files)) {
      if (Array.isArray(group)) files.push(...group);
    }
  }

  if (files.length === 0) return next();

  // Validate ALL files before persisting any of them
  for (const file of files) {
    if (!hasValidImageMagicBytes(file.buffer)) {
      return res.status(400).json({
        success: false,
        message: 'Uploaded file content is not a valid image',
      });
    }
  }

  try {
    for (const file of files) {
      const ext = path.extname(String(file.originalname || '')).toLowerCase();
      const safeExt = ALLOWED_EXTS.has(ext) ? ext : '.jpg';
      const filename = `${Date.now()}-${crypto.randomBytes(16).toString('hex')}${safeExt}`;
      const publicUrl = await persistImage(file.buffer, filename, file.mimetype);
      file.filename = filename;
      file.publicUrl = publicUrl;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function uploadedFileUrl(file) {
  if (!file) return null;
  return file.publicUrl || `/uploads/${file.filename}`;
}
