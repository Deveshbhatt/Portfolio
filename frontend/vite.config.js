import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const escape = (value = '') =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Writes the title, description and social preview into index.html, where search engines look first.
function seo() {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html) {
      const { seo: meta, profile, contact } = JSON.parse(readFileSync('src/data/content.json', 'utf8'));
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
      const site = process.env.VITE_SITE_URL?.replace(/\/+$/, '') || (host ? `https://${host}` : '');
      const person = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: profile.name,
        jobTitle: profile.role,
        address: profile.location,
        email: contact.email,
        sameAs: contact.links.map((link) => link.url),
        ...(site && { url: site }),
      };
      return html
        .replaceAll('%SEO_TITLE%', escape(meta.title))
        .replaceAll('%SEO_DESCRIPTION%', escape(meta.description))
        .replaceAll('%SITE_URL%', escape(site))
        .replace('%PERSON_JSON%', JSON.stringify(person).replace(/</g, '\\u003c'));
    },
  };
}

export default defineConfig({
  plugins: [react(), seo()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});
