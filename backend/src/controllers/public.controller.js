import { databaseReady } from '../config/db.js';
import { HttpError } from '../middleware/errors.js';
import { Media, Message } from '../models/index.js';
import { readPublicContent } from '../services/content.service.js';
import { messageSchema } from '../validation/schemas.js';

export function health(req, res) {
  const ok = databaseReady();
  res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'database unavailable' });
}

export async function getContent(req, res) {
  res.set('Cache-Control', 'no-cache').json(await readPublicContent());
}

export async function getMedia(req, res) {
  const media = await Media.findOne({ _id: req.params.id, kind: 'image', provider: 'mongodb' }).select('+data');
  if (!media) throw new HttpError(404, 'Not found');
  res
    .set({ 'Content-Type': media.mimeType, 'Cache-Control': 'public, max-age=31536000, immutable' })
    .send(media.data);
}

export async function getResume(req, res) {
  const media = await Media.findOne({ kind: 'resume' }).sort('-createdAt').select('+data');
  if (!media) throw new HttpError(404, 'No resume has been uploaded');
  res.set('Cache-Control', 'no-cache').attachment(media.filename).type('application/pdf').send(media.data);
}

export async function createMessage(req, res) {
  // "website" is hidden from people. Only bots fill it in, so answer normally and store nothing.
  if (req.body?.website) return res.status(201).json({ ok: true });
  await Message.create(messageSchema.parse(req.body));
  return res.status(201).json({ ok: true });
}
