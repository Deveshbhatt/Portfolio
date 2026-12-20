import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const text = { type: String, default: '', trim: true };
const options = { timestamps: true, versionKey: false };

// Fields shared by every list the admin can add to, hide and reorder.
const listItem = (fields) =>
  new Schema(
    { ...fields, published: { type: Boolean, default: true }, order: { type: Number, default: 0, index: true } },
    options
  );

export const Project = model(
  'Project',
  listItem({
    title: { ...text, required: true },
    category: text,
    year: text,
    summary: text,
    description: text,
    highlights: [String],
    tech: [String],
    coverImage: text,
    gallery: [String],
    liveUrl: text,
    repoUrl: text,
    accent: text,
    featured: { type: Boolean, default: false },
  })
);

export const Service = model('Service', listItem({ title: { ...text, required: true }, description: text }));

export const SkillGroup = model('SkillGroup', listItem({ title: { ...text, required: true }, skills: [String] }));

export const JourneyStep = model(
  'JourneyStep',
  listItem({ title: { ...text, required: true }, period: text, place: text, description: text })
);

export const Certificate = model(
  'Certificate',
  listItem({ title: { ...text, required: true }, issuer: text, date: text, image: text, credentialUrl: text })
);

// One document holds everything that exists once: name, headings, contact details, SEO.
export const Site = model(
  'Site',
  new Schema(
    {
      key: { type: String, default: 'main', unique: true },
      profile: { type: Schema.Types.Mixed, required: true },
      hero: { type: Schema.Types.Mixed, required: true },
      about: { type: Schema.Types.Mixed, required: true },
      sections: { type: Schema.Types.Mixed, required: true },
      contact: { type: Schema.Types.Mixed, required: true },
      seo: { type: Schema.Types.Mixed, required: true },
    },
    { ...options, minimize: false }
  )
);

export const Message = model(
  'Message',
  new Schema(
    {
      name: { ...text, required: true },
      email: { ...text, required: true },
      subject: text,
      message: { ...text, required: true },
      read: { type: Boolean, default: false, index: true },
    },
    options
  )
);

// Uploaded files. `data` is only filled when the file lives in MongoDB instead of Cloudinary.
export const Media = model(
  'Media',
  new Schema(
    {
      kind: { type: String, enum: ['image', 'resume'], required: true, index: true },
      provider: { type: String, enum: ['mongodb', 'cloudinary'], required: true },
      url: text,
      publicId: text,
      filename: text,
      mimeType: text,
      size: Number,
      data: { type: Buffer, select: false },
    },
    options
  )
);

export const Admin = model(
  'Admin',
  new Schema(
    {
      key: { type: String, default: 'owner', unique: true },
      codeHash: { type: String, required: true },
      passwordHash: { type: String, required: true },
      // Raised whenever the login changes, which signs out every existing session.
      tokenVersion: { type: Number, default: 0 },
    },
    options
  )
);
