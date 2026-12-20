import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (req, res) => res.status(404).json({ message: 'Not found' });

// Express needs all four arguments to treat this as an error handler.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) fields[issue.path.join('.')] ??= issue.message;
    return res.status(422).json({ message: 'Check the highlighted fields', fields });
  }
  if (err instanceof multer.MulterError) {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooBig ? 413 : 400).json({ message: tooBig ? 'File is too large. The limit is 8 MB.' : 'Upload failed' });
  }
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });

  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({
    message: status === 500 && env.isProduction ? 'Something went wrong on the server' : err.message,
  });
}
