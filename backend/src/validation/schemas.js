import { z } from 'zod';

const line = (max = 160) => z.string().trim().max(max).default('');
const required = (label, max = 160) => z.string().trim().min(1, `${label} is required`).max(max);
const block = (max = 4000) => z.string().trim().max(max).default('');
const flag = (value) => z.boolean().default(value);
const strings = (maxItems, maxLength) =>
  z
    .array(z.string().trim().max(maxLength))
    .max(maxItems)
    .default([])
    .transform((items) => items.filter(Boolean));

// Only web links and site-relative paths. This is what keeps javascript: links out of the page.
const isSafeUrl = (value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value) || /^\/(?!\/)[^\s]*$/.test(value);
const url = z
  .string()
  .trim()
  .max(1000)
  .default('')
  .refine(isSafeUrl, 'Enter a full link that starts with https://');

const colour = z
  .string()
  .trim()
  .default('')
  .refine((v) => v === '' || /^#[0-9a-f]{6}$/i.test(v), 'Use a colour like #22305c');

const email = z.string().trim().max(200).pipe(z.email('Enter a valid email address'));

export const collectionSchemas = {
  projects: z.object({
    title: required('Title'),
    category: line(80),
    year: line(40),
    summary: block(400),
    description: block(),
    highlights: strings(20, 400),
    tech: strings(30, 60),
    coverImage: url,
    gallery: z.array(url).max(12).default([]).transform((items) => items.filter(Boolean)),
    liveUrl: url,
    repoUrl: url,
    accent: colour,
    featured: flag(false),
    published: flag(true),
  }),
  services: z.object({ title: required('Title'), description: block(400), published: flag(true) }),
  skills: z.object({ title: required('Group name'), skills: strings(40, 60), published: flag(true) }),
  journey: z.object({
    title: required('Title'),
    period: line(60),
    place: line(120),
    description: block(1000),
    published: flag(true),
  }),
  certificates: z.object({
    title: required('Title'),
    issuer: line(120),
    date: line(60),
    image: url,
    credentialUrl: url,
    published: flag(true),
  }),
};

const section = z.object({ visible: flag(true), navLabel: line(30), heading: required('Heading'), intro: block(500) });

export const siteSchemas = {
  profile: z.object({
    name: required('Name', 60),
    role: line(120),
    location: line(120),
    available: flag(true),
    availabilityText: line(120),
    photo: url,
  }),
  hero: z.object({
    intro: block(400),
    primaryLabel: required('First button text', 40),
    resumeLabel: required('Resume button text', 40),
  }),
  about: z.object({
    body: block(),
    strengths: z.array(z.object({ title: required('Title'), text: block(400) })).max(8).default([]),
    educationTitle: line(160),
    educationDetail: line(200),
    softSkills: strings(20, 60),
  }),
  sections: z.object({
    projects: section,
    services: section,
    about: section,
    skills: section,
    journey: section,
    certificates: section,
    contact: section,
  }),
  contact: z.object({
    email,
    phone: line(40),
    whatsapp: z
      .string()
      .trim()
      .default('')
      .refine((v) => v === '' || /^\d{8,15}$/.test(v), 'Digits only with country code, like 919876543210'),
    links: z
      .array(z.object({ label: required('Label', 40), url: url.refine((v) => v !== '', 'Link is required') }))
      .max(12)
      .default([]),
    footerText: line(200),
  }),
  seo: z.object({ title: required('Page title', 120), description: block(320) }),
};

export const loginSchema = z.object({ code: z.string().min(1).max(200), password: z.string().min(1).max(200) });

export const credentialsSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(200),
  newCode: z
    .string()
    .trim()
    .max(64)
    .default('')
    .refine((v) => v === '' || v.length >= 4, 'Use at least 4 characters'),
  newPassword: z
    .string()
    // bcrypt only reads the first 72 bytes.
    .max(72)
    .default('')
    .refine((v) => v === '' || v.length >= 10, 'Use at least 10 characters'),
});

export const messageSchema = z.object({
  name: required('Your name', 100),
  email,
  subject: line(160),
  message: z.string().trim().min(10, 'Write at least 10 characters').max(4000),
});

export const orderSchema = z.object({ ids: z.array(z.string().regex(/^[a-f0-9]{24}$/)).max(500) });
