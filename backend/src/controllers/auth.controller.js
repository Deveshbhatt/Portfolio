import bcrypt from 'bcryptjs';
import { HttpError } from '../middleware/errors.js';
import { signToken } from '../middleware/auth.js';
import { Admin } from '../models/index.js';
import { hash } from '../services/setup.service.js';
import { credentialsSchema, loginSchema } from '../validation/schemas.js';

export async function login(req, res) {
  const { code, password } = loginSchema.parse(req.body);
  const admin = await Admin.findOne({ key: 'owner' });
  if (!admin) throw new HttpError(503, 'The admin account is not set up yet');

  // Check both every time and give one message, so a guess never learns which half was right.
  const [codeOk, passwordOk] = await Promise.all([
    bcrypt.compare(code.trim(), admin.codeHash),
    bcrypt.compare(password, admin.passwordHash),
  ]);
  if (!codeOk || !passwordOk) throw new HttpError(401, 'Admin code or password is incorrect');
  res.json({ token: signToken(admin) });
}

export async function updateCredentials(req, res) {
  const { currentPassword, newCode, newPassword } = credentialsSchema.parse(req.body);
  if (!newCode && !newPassword) throw new HttpError(400, 'Enter a new admin code or a new password');
  if (!(await bcrypt.compare(currentPassword, req.admin.passwordHash))) {
    return res.status(422).json({
      message: 'Current password is incorrect',
      fields: { currentPassword: 'Current password is incorrect' },
    });
  }

  if (newCode) req.admin.codeHash = await hash(newCode);
  if (newPassword) req.admin.passwordHash = await hash(newPassword);
  req.admin.tokenVersion += 1;
  await req.admin.save();
  return res.json({ token: signToken(req.admin) });
}
