import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import * as auth from '../controllers/auth.controller.js';
import * as site from '../controllers/public.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginLimiter, messageLimiter } from '../middleware/limits.js';
import { requireFile, upload } from '../middleware/upload.js';

export const publicRoutes = Router()
  .get('/health', site.health)
  .get('/content', site.getContent)
  .get('/media/:id', site.getMedia)
  .get('/resume', site.getResume)
  .post('/messages', messageLimiter, site.createMessage)
  .post('/auth/login', loginLimiter, auth.login);

export const adminRoutes = Router()
  .use(requireAdmin)
  .get('/overview', admin.overview)
  .put('/credentials', loginLimiter, auth.updateCredentials)
  .put('/site/:key', admin.updateSite)
  .post('/images', upload, requireFile('image'), admin.uploadImage)
  .post('/resume', upload, requireFile('pdf'), admin.uploadResume)
  .delete('/resume', admin.deleteResume)
  .get('/messages', admin.listMessages)
  .patch('/messages/:id', admin.markMessage)
  .delete('/messages/:id', admin.deleteMessage)
  .post('/collections/:collection', admin.createItem)
  .put('/collections/:collection/order', admin.reorderItems)
  .put('/collections/:collection/:id', admin.updateItem)
  .delete('/collections/:collection/:id', admin.deleteItem);
