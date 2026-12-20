import { env } from '../config/env.js';
import { HttpError } from '../middleware/errors.js';
import { Media, Message, Site } from '../models/index.js';
import { clearContentCache, collections, readContent, resumeInfo } from '../services/content.service.js';
import { pruneUnusedImages, saveImage, saveResume } from '../services/media.service.js';
import { collectionSchemas, orderSchema, siteSchemas } from '../validation/schemas.js';

const afterWrite = () => {
  clearContentCache();
  pruneUnusedImages().catch((error) => console.error('Image clean-up failed:', error.message));
};

const pick = (source, key) => {
  if (!Object.hasOwn(source, key)) throw new HttpError(404, 'Not found');
  return source[key];
};

export async function overview(req, res) {
  const [content, unread] = await Promise.all([
    readContent({ includeHidden: true }),
    Message.countDocuments({ read: false }),
  ]);
  res.json({ content, unread, imageStorage: env.cloudinaryReady ? 'cloudinary' : 'mongodb' });
}

/* Single blocks: profile, hero, about, sections, contact, seo */
export async function updateSite(req, res) {
  const { key } = req.params;
  const value = pick(siteSchemas, key).parse(req.body);
  const site = await Site.findOneAndUpdate({ key: 'main' }, { $set: { [key]: value } }, { returnDocument: 'after' }).lean();
  if (!site) throw new HttpError(404, 'Site content has not been created yet');
  afterWrite();
  res.json(site[key]);
}

/* Lists: projects, services, skills, journey, certificates */
export async function createItem(req, res) {
  const Model = pick(collections, req.params.collection);
  const value = collectionSchemas[req.params.collection].parse(req.body);
  const last = await Model.findOne().sort('-order').select('order').lean();
  const item = await Model.create({ ...value, order: (last?.order ?? -1) + 1 });
  afterWrite();
  res.status(201).json({ ...value, id: item.id });
}

export async function updateItem(req, res) {
  const Model = pick(collections, req.params.collection);
  const value = collectionSchemas[req.params.collection].parse(req.body);
  const item = await Model.findByIdAndUpdate(req.params.id, { $set: value }, { returnDocument: 'after' });
  if (!item) throw new HttpError(404, 'This item no longer exists');
  afterWrite();
  res.json({ ...value, id: item.id });
}

export async function deleteItem(req, res) {
  const item = await pick(collections, req.params.collection).findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'This item no longer exists');
  afterWrite();
  res.status(204).end();
}

export async function reorderItems(req, res) {
  const Model = pick(collections, req.params.collection);
  const { ids } = orderSchema.parse(req.body);
  if (ids.length) {
    await Model.bulkWrite(ids.map((_id, order) => ({ updateOne: { filter: { _id }, update: { $set: { order } } } })));
  }
  clearContentCache();
  res.status(204).end();
}

/* Files */
export async function uploadImage(req, res) {
  const media = await saveImage(req.file, req.fileType);
  res.status(201).json({ url: media.url });
}

export async function uploadResume(req, res) {
  await saveResume(req.file.buffer, req.file.originalname);
  clearContentCache();
  res.status(201).json(await resumeInfo());
}

export async function deleteResume(req, res) {
  await Media.deleteMany({ kind: 'resume' });
  clearContentCache();
  res.status(204).end();
}

/* Inbox */
export async function listMessages(req, res) {
  const messages = await Message.find().sort('-createdAt').limit(500).lean();
  res.json(messages.map(({ _id, ...message }) => ({ id: String(_id), ...message })));
}

export async function markMessage(req, res) {
  const message = await Message.findByIdAndUpdate(req.params.id, { read: req.body?.read === true });
  if (!message) throw new HttpError(404, 'This message no longer exists');
  res.status(204).end();
}

export async function deleteMessage(req, res) {
  await Message.findByIdAndDelete(req.params.id);
  res.status(204).end();
}
