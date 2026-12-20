// Adds the starting content to an empty database. Safe to run twice.
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { ensureAdmin, ensureContent } from '../services/setup.service.js';

await connectDatabase();
console.log(`Site content: ${await ensureContent()}`);
console.log(`Admin account: ${await ensureAdmin()}`);
await mongoose.disconnect();
