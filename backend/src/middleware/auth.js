import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { HttpError } from './errors.js';

export const signToken = (admin) =>
  jwt.sign({ ver: admin.tokenVersion }, env.JWT_SECRET, {
    subject: admin.id,
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });

export async function requireAdmin(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Sign in to continue');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Your session has ended. Sign in again.');
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin || admin.tokenVersion !== payload.ver) {
    throw new HttpError(401, 'Your session has ended. Sign in again.');
  }
  req.admin = admin;
  res.set('Cache-Control', 'no-store');
  next();
}
