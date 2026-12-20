import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { pruneUnusedImages } from './services/media.service.js';
import { ensureAdmin, ensureContent } from './services/setup.service.js';

async function start() {
  await connectDatabase();
  console.log(`Database connected (${env.MONGODB_DB})`);
  console.log(`Site content: ${await ensureContent()}`);
  console.log(`Admin account: ${await ensureAdmin({ reset: env.ADMIN_RESET })}`);
  if (env.ADMIN_RESET) console.warn('ADMIN_RESET is on. Set it back to false after signing in.');
  console.log(`Image storage: ${env.cloudinaryReady ? 'Cloudinary' : 'MongoDB (Cloudinary is not fully configured)'}`);
  console.log(`Allowed frontends: ${env.allowedOrigins.join(', ')}`);

  const server = createApp().listen(env.PORT, '0.0.0.0', (error) => {
    if (error) throw error;
    console.log(`API listening on port ${env.PORT}`);
  });
  pruneUnusedImages().catch((error) => console.error('Image clean-up failed:', error.message));

  const stop = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

start().catch((error) => {
  console.error(`Startup failed: ${error.message}`);
  if (/ServerSelection|ENOTFOUND|ETIMEOUT|querySrv/i.test(`${error.name} ${error.message}`)) {
    console.error('Check MONGODB_URI, and allow access from anywhere (0.0.0.0/0) under Atlas > Network Access.');
  }
  process.exit(1);
});
