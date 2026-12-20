import multer from 'multer';
import { HttpError } from './errors.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
}).single('file');

// Trust the file's own bytes, not the name or type the browser claims.
export function detectType(buffer) {
  const ascii = (start, end) => buffer.subarray(start, end).toString('latin1');
  if (ascii(0, 5) === '%PDF-') return 'application/pdf';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'GIF8') return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 12) === 'ftypavif') return 'image/avif';
  return null;
}

export function requireFile(kind) {
  return (req, res, next) => {
    if (!req.file) throw new HttpError(400, 'Choose a file to upload');
    const type = detectType(req.file.buffer);
    const ok = kind === 'pdf' ? type === 'application/pdf' : type?.startsWith('image/');
    if (!ok) {
      throw new HttpError(415, kind === 'pdf' ? 'The resume must be a PDF file' : 'Use a JPG, PNG, WebP, AVIF or GIF image');
    }
    req.fileType = type;
    next();
  };
}
