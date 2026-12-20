// Replaces the admin login with ADMIN_CODE and ADMIN_PASSWORD from the environment.
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { ensureAdmin } from '../services/setup.service.js';

await connectDatabase();
console.log(`Admin account: ${await ensureAdmin({ reset: true })}`);
await mongoose.disconnect();
