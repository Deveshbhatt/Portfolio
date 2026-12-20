import {
  Award, BookUser, Briefcase, FileText, Hammer, Home, Inbox, KeyRound, LayoutList, Mail, Mountain, Search, Sparkles, UserRound,
} from 'lucide-react';

/* Every screen is described here. To add a field: add it here and in backend/src/validation/schemas.js. */

const text = (name, label, extra) => ({ name, label, type: 'text', ...extra });
const area = (name, label, extra) => ({ name, label, type: 'textarea', ...extra });
const toggle = (name, label, hint) => ({ name, label, type: 'toggle', hint });
const published = toggle('published', 'Show on the website');

export const collections = {
  projects: {
    label: 'Projects',
    singular: 'project',
    icon: Briefcase,
    intro: 'Featured projects appear large with a 3D screen. The rest appear in the grid below them.',
    detail: (p) => [p.category, p.featured && 'Featured'].filter(Boolean).join(', '),
    fields: [
      text('title', 'Title', { required: true }),
      text('category', 'Type of project', { hint: 'For example: Business website' }),
      text('year', 'Year', { hint: 'Optional' }),
      area('summary', 'Short summary', { hint: 'One or two sentences, shown on the page.' }),
      area('description', 'Full description', { rows: 5, hint: 'Shown when someone opens the project.' }),
      { name: 'highlights', label: 'What you did', type: 'lines', hint: 'One point per line.' },
      { name: 'tech', label: 'Built with', type: 'tags', hint: 'Separate with commas.' },
      { name: 'coverImage', label: 'Main screenshot', type: 'image', hint: 'Wide images work best, around 1440 by 900. Without one, a map pattern is drawn.' },
      { name: 'gallery', label: 'More screenshots', type: 'images', hint: 'The first one floats in front of the main screenshot on featured projects.' },
      text('liveUrl', 'Website link', { inputMode: 'url', placeholder: 'https://' }),
      text('repoUrl', 'Code link', { inputMode: 'url', placeholder: 'https://github.com/' }),
      { name: 'accent', label: 'Background colour', type: 'colour', hint: 'Used behind the pattern when there is no screenshot.' },
      toggle('featured', 'Feature this project'),
      published,
    ],
    empty: { title: '', category: '', year: '', summary: '', description: '', highlights: [], tech: [], coverImage: '', gallery: [], liveUrl: '', repoUrl: '', accent: '#2a3570', featured: false, published: true },
  },
  services: {
    label: 'Services',
    singular: 'service',
    icon: Hammer,
    detail: (s) => s.description,
    fields: [text('title', 'Title', { required: true }), area('description', 'Description'), published],
    empty: { title: '', description: '', published: true },
  },
  skills: {
    label: 'Skills',
    singular: 'skill group',
    icon: Sparkles,
    detail: (s) => s.skills.join(', '),
    fields: [
      text('title', 'Group name', { required: true }),
      { name: 'skills', label: 'Skills', type: 'tags', hint: 'Separate with commas.' },
      published,
    ],
    empty: { title: '', skills: [], published: true },
  },
  journey: {
    label: 'Journey',
    singular: 'step',
    icon: Mountain,
    intro: 'Each step becomes a lantern on the mountain road, in this order.',
    detail: (j) => [j.period, j.place].filter(Boolean).join(', '),
    fields: [
      text('title', 'Title', { required: true }),
      text('period', 'When', { hint: 'For example: 2023, or June 2025. Leave empty to show no date.' }),
      text('place', 'Where, or with whom'),
      area('description', 'Description'),
      published,
    ],
    empty: { title: '', period: '', place: '', description: '', published: true },
  },
  certificates: {
    label: 'Certificates',
    singular: 'certificate',
    icon: Award,
    intro: 'This section stays hidden on the website until you add the first certificate.',
    detail: (c) => [c.issuer, c.date].filter(Boolean).join(', '),
    fields: [
      text('title', 'Title', { required: true }),
      text('issuer', 'Issued by'),
      text('date', 'Date'),
      { name: 'image', label: 'Certificate image', type: 'image' },
      text('credentialUrl', 'Verification link', { inputMode: 'url', placeholder: 'https://' }),
      published,
    ],
    empty: { title: '', issuer: '', date: '', image: '', credentialUrl: '', published: true },
  },
};

const sectionGroup = (name, title) => ({
  name,
  title,
  type: 'group',
  fields: [
    toggle('visible', 'Show this section'),
    text('heading', 'Heading', { required: true }),
    area('intro', 'Text under the heading', { hint: 'Optional', rows: 2 }),
    text('navLabel', 'Name in the menu', { hint: 'Leave empty to keep it out of the menu.' }),
  ],
});

export const blocks = {
  profile: {
    label: 'Name and photo',
    icon: UserRound,
    fields: [
      text('name', 'Full name', { required: true }),
      text('role', 'Role'),
      text('location', 'Location'),
      toggle('available', 'Available for work'),
      text('availabilityText', 'Availability text'),
      { name: 'photo', label: 'Photo', type: 'image', hint: 'Optional. Appears in the About section. Upright photos work best.' },
    ],
  },
  hero: {
    label: 'Opening screen',
    icon: Home,
    fields: [
      area('intro', 'Introduction'),
      text('primaryLabel', 'First button', { required: true }),
      text('resumeLabel', 'Resume button', { required: true }),
    ],
  },
  about: {
    label: 'About',
    icon: BookUser,
    fields: [
      area('body', 'About you', { rows: 9, hint: 'Leave an empty line between paragraphs.' }),
      text('educationTitle', 'Degree'),
      text('educationDetail', 'College and years'),
      { name: 'softSkills', label: 'How you work', type: 'tags', hint: 'Separate with commas.' },
      {
        name: 'strengths',
        label: 'Reasons to work with you',
        type: 'rows',
        addLabel: 'Add a reason',
        fields: [text('title', 'Title', { required: true }), area('text', 'Text', { rows: 2 })],
        empty: { title: '', text: '' },
      },
    ],
  },
  sections: {
    label: 'Headings and menu',
    icon: LayoutList,
    fields: [
      sectionGroup('projects', 'Projects'),
      sectionGroup('services', 'Services'),
      sectionGroup('about', 'About'),
      sectionGroup('skills', 'Skills'),
      sectionGroup('certificates', 'Certificates'),
      sectionGroup('journey', 'Journey'),
      sectionGroup('contact', 'Contact'),
    ],
  },
  contact: {
    label: 'Contact details',
    icon: Mail,
    fields: [
      text('email', 'Email', { required: true, inputMode: 'email' }),
      text('phone', 'Phone', { inputMode: 'tel' }),
      text('whatsapp', 'WhatsApp number', { inputMode: 'numeric', hint: 'Digits only with country code, like 919876543210. Leave empty to hide.' }),
      {
        name: 'links',
        label: 'Social links',
        type: 'rows',
        addLabel: 'Add a link',
        fields: [text('label', 'Label', { required: true, placeholder: 'GitHub' }), text('url', 'Link', { required: true, inputMode: 'url', placeholder: 'https://' })],
        empty: { label: '', url: '' },
      },
      text('footerText', 'Footer text'),
    ],
  },
  seo: {
    label: 'Search engines',
    icon: Search,
    intro: 'What Google shows for this website. Search engines pick up changes after the next deploy on Vercel.',
    fields: [text('title', 'Page title', { required: true }), area('description', 'Description', { hint: 'Around 150 characters works best.' })],
  },
};

export const menu = [
  { title: 'Inbox', items: [{ id: 'messages', label: 'Messages', icon: Inbox }] },
  { title: 'Content', items: Object.entries(collections).map(([id, c]) => ({ id, label: c.label, icon: c.icon })) },
  {
    title: 'Website text',
    items: [...Object.entries(blocks).map(([id, b]) => ({ id, label: b.label, icon: b.icon })), { id: 'resume', label: 'Resume file', icon: FileText }],
  },
  { title: 'Account', items: [{ id: 'login', label: 'Change login', icon: KeyRound }] },
];
