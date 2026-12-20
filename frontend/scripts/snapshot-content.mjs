// Runs before every build. Saves the live content into the bundle, so the first visit
// shows real text at once, even while a free Render server is still waking up.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';

if (existsSync('.env')) process.loadEnvFile('.env');
const api = (process.env.VITE_API_URL ?? '').replace(/\/+$/, '');

if (!api) {
  console.warn('[content] VITE_API_URL is not set. Building with the bundled content.');
} else {
  try {
    const res = await fetch(`${api}/api/content`, { signal: AbortSignal.timeout(90_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const content = await res.json();
    if (!content?.profile?.name || !Array.isArray(content.projects)) throw new Error('unexpected response');
    await writeFile('src/data/content.json', `${JSON.stringify(content, null, 2)}\n`);
    console.log('[content] Bundled the latest content from the API.');
  } catch (error) {
    console.warn(`[content] Could not reach ${api} (${error.message}). Building with the bundled content.`);
  }
}
