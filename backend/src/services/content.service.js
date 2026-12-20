import { Certificate, JourneyStep, Media, Project, Service, Site, SkillGroup } from '../models/index.js';

export const collections = {
  projects: Project,
  services: Service,
  skills: SkillGroup,
  journey: JourneyStep,
  certificates: Certificate,
};

export const siteKeys = ['profile', 'hero', 'about', 'sections', 'contact', 'seo'];

// The public payload is read far more often than it changes, so it stays in memory until a write.
let cache = null;
let generation = 0;
export const clearContentCache = () => {
  cache = null;
  generation += 1;
};

const clean = ({ _id, createdAt, updatedAt, order, ...rest }) => ({ id: String(_id), ...rest });

export async function resumeInfo() {
  const file = await Media.findOne({ kind: 'resume' }).sort('-createdAt').lean();
  return file
    ? { url: `/api/resume?v=${file._id}`, filename: file.filename, size: file.size, updatedAt: file.createdAt }
    : null;
}

export async function readContent({ includeHidden = false } = {}) {
  const filter = includeHidden ? {} : { published: true };
  const names = Object.keys(collections);
  const [site, resume, ...lists] = await Promise.all([
    Site.findOne({ key: 'main' }).lean(),
    resumeInfo(),
    ...names.map((name) => collections[name].find(filter).sort({ order: 1, createdAt: 1 }).lean()),
  ]);

  const content = { resume };
  for (const key of siteKeys) content[key] = site?.[key] ?? {};
  names.forEach((name, i) => {
    content[name] = lists[i].map(clean);
  });
  return content;
}

export async function readPublicContent() {
  if (cache) return cache;
  const startedAt = generation;
  const content = await readContent();
  // Skip caching if something was saved while this read was in flight.
  if (startedAt === generation) cache = content;
  return content;
}
