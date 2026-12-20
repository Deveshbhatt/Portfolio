import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { Media } from '../models/index.js';
import { readContent } from './content.service.js';

if (env.cloudinaryReady) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const sendToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'devesh-portfolio', resource_type: 'image' }, (error, result) => {
        if (!error) return resolve(result);
        const failure = new Error(`Cloudinary rejected the upload: ${error.message}`);
        failure.status = 502;
        return reject(failure);
      })
      .end(buffer);
  });

const safeName = (name) => name.replace(/[^\w.\- ]+/g, '').trim().slice(0, 120);

export async function saveImage({ buffer, originalname }, mimeType) {
  const base = { kind: 'image', filename: safeName(originalname), mimeType, size: buffer.length };

  if (env.cloudinaryReady) {
    const result = await sendToCloudinary(buffer);
    // f_auto,q_auto lets Cloudinary pick the smallest format each browser supports.
    const url = result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
    return Media.create({ ...base, provider: 'cloudinary', url, publicId: result.public_id });
  }

  const media = new Media({ ...base, provider: 'mongodb', data: buffer });
  media.url = `/api/media/${media.id}`;
  return media.save();
}

// The resume always lives in MongoDB: free Cloudinary accounts block PDF delivery by default.
export async function saveResume(buffer, filename) {
  const created = await Media.create({
    kind: 'resume',
    provider: 'mongodb',
    filename: safeName(filename) || 'resume.pdf',
    mimeType: 'application/pdf',
    size: buffer.length,
    data: buffer,
  });
  await Media.deleteMany({ kind: 'resume', _id: { $ne: created._id } });
  return created;
}

const DAY = 24 * 60 * 60 * 1000;

/** Deletes images that nothing on the site uses. The one-day grace period protects unsaved edits. */
export async function pruneUnusedImages() {
  const candidates = await Media.find({ kind: 'image', createdAt: { $lt: new Date(Date.now() - DAY) } }).lean();
  if (!candidates.length) return;
  const inUse = JSON.stringify(await readContent({ includeHidden: true }));
  for (const media of candidates) {
    if (inUse.includes(media.url)) continue;
    if (media.provider === 'cloudinary') {
      if (!env.cloudinaryReady) continue;
      await cloudinary.uploader.destroy(media.publicId);
    }
    await Media.deleteOne({ _id: media._id });
  }
}
