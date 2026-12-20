import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Admin, Media, Site } from '../models/index.js';
import { clearContentCache, collections, siteKeys } from './content.service.js';
import { saveResume } from './media.service.js';

export const hash = (value) => bcrypt.hash(value, 12);

/** Creates the admin on first start. With `reset`, replaces the login with the one in the environment. */
export async function ensureAdmin({ reset = false } = {}) {
  const admin = await Admin.findOne({ key: 'owner' });
  if (admin && !reset) return 'unchanged';

  const codeHash = await hash(env.ADMIN_CODE);
  const passwordHash = await hash(env.ADMIN_PASSWORD);
  if (admin) {
    admin.set({ codeHash, passwordHash, tokenVersion: admin.tokenVersion + 1 });
    await admin.save();
    return 'reset';
  }
  await Admin.create({ codeHash, passwordHash });
  return 'created';
}

/** Fills an empty database with the starting content. Never touches a database already in use. */
export async function ensureContent() {
  if (await Site.exists({ key: 'main' })) return 'unchanged';

  const file = new URL('../data/default-content.json', import.meta.url);
  const content = JSON.parse(await readFile(file, 'utf8'));

  for (const [name, Model] of Object.entries(collections)) {
    if (await Model.estimatedDocumentCount()) continue;
    await Model.insertMany(content[name].map(({ id, ...item }, order) => ({ ...item, order })));
  }
  if (!(await Media.exists({ kind: 'resume' }))) {
    const pdf = await readFile(new URL('../../assets/default-resume.pdf', import.meta.url));
    await saveResume(pdf, content.resume.filename);
  }
  // Written last, so an interrupted first start is picked up again on the next one.
  await Site.create(Object.fromEntries(siteKeys.map((key) => [key, content[key]])));
  clearContentCache();
  return 'created';
}
