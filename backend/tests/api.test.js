import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

const CODE = 'test-code';
const PASSWORD = 'test-password-1';
const ORIGIN = 'https://site.example';
// Runs on a local in-memory MongoDB. Set TEST_MONGODB_URI to use another server instead.
// Either way it works in its own temporary database, which is dropped at the end.
const TEST_DB = `portfolio_test_${process.pid}_${Date.now()}`;
let mongo;
let api;
let token;

const admin = (method, path) => api[method](`/api/admin${path}`).set('Authorization', `Bearer ${token}`);
const publicContent = async () => (await api.get('/api/content').expect(200)).body;

before(async () => {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongo = await MongoMemoryServer.create();
    uri = mongo.getUri();
  }
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: uri,
    MONGODB_DB: TEST_DB,
    FRONTEND_URL: `${ORIGIN}/`,
    JWT_SECRET: 'x'.repeat(40),
    ADMIN_CODE: CODE,
    ADMIN_PASSWORD: PASSWORD,
    CLOUDINARY_CLOUD_NAME: '',
  });
  const { connectDatabase } = await import('../src/config/db.js');
  const { ensureAdmin, ensureContent } = await import('../src/services/setup.service.js');
  const { createApp } = await import('../src/app.js');
  await connectDatabase();
  assert.equal(await ensureContent(), 'created');
  assert.equal(await ensureContent(), 'unchanged');
  assert.equal(await ensureAdmin(), 'created');
  api = request(createApp());
});

after(async () => {
  if (mongoose.connection.name === TEST_DB) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('public content is complete and only allowed origins get CORS headers', async () => {
  const allowed = await api.get('/api/content').set('Origin', ORIGIN).expect(200);
  assert.equal(allowed.headers['access-control-allow-origin'], ORIGIN);
  assert.equal(allowed.body.profile.name, 'Devesh Kumar Bhatt');
  assert.equal(allowed.body.projects.length, 5);
  const blocked = await api.get('/api/content').set('Origin', 'https://evil.example');
  assert.notEqual(blocked.headers['access-control-allow-origin'], 'https://evil.example');
});

test('admin routes reject missing and forged tokens', async () => {
  await api.get('/api/admin/overview').expect(401);
  await api.get('/api/admin/overview').set('Authorization', 'Bearer a.b.c').expect(401);
});

test('sign-in needs both the code and the password', async () => {
  await api.post('/api/auth/login').send({ code: CODE, password: 'wrong' }).expect(401);
  await api.post('/api/auth/login').send({ code: 'wrong', password: PASSWORD }).expect(401);
  await api.post('/api/auth/login').send({ code: { $ne: '' }, password: { $ne: '' } }).expect(422);
  const res = await api.post('/api/auth/login').send({ code: CODE, password: PASSWORD }).expect(200);
  token = res.body.token;
  await admin('get', '/overview').expect(200);
});

test('projects can be added, hidden, reordered and deleted', async () => {
  const { body } = await admin('post', '/collections/projects').send({ title: 'New project' }).expect(201);
  let projects = (await publicContent()).projects;
  assert.equal(projects.at(-1).title, 'New project');

  const ids = projects.map((p) => p.id).reverse();
  await admin('put', '/collections/projects/order').send({ ids }).expect(204);
  projects = (await publicContent()).projects;
  assert.equal(projects[0].title, 'New project');

  await admin('put', `/collections/projects/${body.id}`).send({ title: 'New project', published: false }).expect(200);
  projects = (await publicContent()).projects;
  assert.ok(!projects.some((p) => p.id === body.id));

  await admin('delete', `/collections/projects/${body.id}`).expect(204);
  await admin('delete', `/collections/projects/${body.id}`).expect(404);
  await admin('post', '/collections/constructor').send({}).expect(404);
});

test('unsafe links and missing titles are refused with field errors', async () => {
  const res = await admin('post', '/collections/projects').send({ title: '', liveUrl: 'javascript:alert(1)' }).expect(422);
  assert.ok(res.body.fields.title);
  assert.ok(res.body.fields.liveUrl);
});

test('site text saves and appears publicly', async () => {
  const { hero } = await publicContent();
  await admin('put', '/site/hero').send({ ...hero, intro: 'Changed' }).expect(200);
  assert.equal((await publicContent()).hero.intro, 'Changed');
});

test('images are checked by content and served back', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const { body } = await admin('post', '/images').attach('file', png, 'a.png').expect(201);
  const image = await api.get(body.url).expect(200);
  assert.equal(image.headers['content-type'], 'image/png');
  assert.deepEqual(image.body, png);
  await admin('post', '/images').attach('file', Buffer.from('<svg onload=alert(1)>'), 'a.png').expect(415);
});

test('the resume can be replaced and removed', async () => {
  await api.get('/api/resume').expect(200).expect('Content-Type', /pdf/);
  await admin('post', '/resume').attach('file', Buffer.from('not a pdf'), 'cv.pdf').expect(415);
  await admin('post', '/resume').attach('file', Buffer.from('%PDF-1.4 test'), 'New CV.pdf').expect(201);
  const res = await api.get('/api/resume').expect(200);
  assert.match(res.headers['content-disposition'], /New CV\.pdf/);
  await admin('delete', '/resume').expect(204);
  await api.get('/api/resume').expect(404);
  assert.equal((await publicContent()).resume, null);
});

test('contact messages reach the inbox and bots are dropped', async () => {
  const good = { name: 'Asha', email: 'asha@example.com', message: 'I need a website for my shop.' };
  await api.post('/api/messages').send(good).expect(201);
  await api.post('/api/messages').send({ ...good, website: 'spam' }).expect(201);
  await api.post('/api/messages').send({ ...good, email: 'nope' }).expect(422);
  const { body } = await admin('get', '/messages').expect(200);
  assert.equal(body.length, 1);
  await admin('patch', `/messages/${body[0].id}`).send({ read: true }).expect(204);
  await admin('delete', `/messages/${body[0].id}`).expect(204);
});

test('changing the login signs out older sessions', async () => {
  const old = token;
  await admin('put', '/credentials').send({ currentPassword: 'wrong', newPassword: 'another-pass-2' }).expect(422);
  const { body } = await admin('put', '/credentials').send({ currentPassword: PASSWORD, newPassword: 'another-pass-2' }).expect(200);
  await api.get('/api/admin/overview').set('Authorization', `Bearer ${old}`).expect(401);
  token = body.token;
  await admin('get', '/overview').expect(200);
});

test('repeated failed sign-ins are blocked', async () => {
  let status;
  for (let i = 0; i < 10; i += 1) {
    status = (await api.post('/api/auth/login').send({ code: 'x', password: 'y' })).status;
  }
  assert.equal(status, 429);
});
