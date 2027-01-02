// Integration test: photograph consent and removal requests arrive through the
// public grievance route, so the office register, the reference number and the
// acknowledgement email are the same machinery a complaint already uses.
//
// Runs the real complaintRoutes against an in-memory Postgres (pg-mem).
//
//   node backend_node/tests/photoConsent.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.registerEnum('enum_Complaints_status', ['received', 'under_review', 'awaiting_information', 'resolved', 'closed']);
mem.public.interceptQueries((sql) => {
  if (sql.includes('pg_enum') && /typname='enum_/.test(sql)) return [];
  if (/DROP TYPE IF EXISTS "public"\."enum_/.test(sql)) return [];
  if (/DECIMAL\(\d+,\s*\d+\)/.test(sql)) {
    mem.public.none(sql.replace(/DECIMAL\((\d+),\s*(\d+)\)/g, 'NUMERIC($1,$2)'));
    return [];
  }
  return null;
});
const pgAdapter = mem.adapters.createPg();
const realPgPath = require.resolve('pg');
require(realPgPath);
require.cache[realPgPath].exports = { ...require.cache[realPgPath].exports, Client: pgAdapter.Client, Pool: pgAdapter.Pool };

const express = require('express');
const { sequelize } = require('../models/social');
const Complaint = require('../models/Complaint');

let passed = 0;
let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed += 1; console.log(`  ✓ ${label}`); }
  else { failed += 1; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

const consentBody = (over = {}) => ({
  fullName: 'Sunita Pandey',
  email: 'sunita@example.com',
  phone: '9718300000',
  category: 'photo_consent',
  subject: 'Photo consent — Aarav — Classroom session, Dadar',
  description: 'Guardian: Sunita Pandey (Mother)\nChild: Aarav\nPermitted use: Website, organisation profile and printed reports',
  ...over,
});

const removalBody = (over = {}) => ({
  fullName: 'Ramesh Kumar',
  email: 'ramesh@example.com',
  category: 'photo_removal',
  subject: 'Photo removal request — /images/real/classroom-floor-seating.jpg',
  description: 'Photograph: /images/real/classroom-floor-seating.jpg\nWhere it was seen: Website',
  ...over,
});

async function main() {
  await sequelize.sync({ force: true });

  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', require('../routes/complaintRoutes'));
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, headers = {}) => fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

  console.log('\nPhotograph consent through the grievance route:');

  const consentRes = await post('/api/complaints', consentBody());
  const consent = await consentRes.json();
  ok('consent request is accepted', consentRes.status === 201, `status ${consentRes.status}`);
  ok('a reference number is returned', /^SSF-GRV-\d{8}-[0-9A-F]{6}$/.test(consent.reference || ''), consent.reference);

  const storedConsent = await Complaint.findOne({ where: { reference: consent.reference } });
  ok('the record is stored with the photo_consent category', storedConsent?.category === 'photo_consent', storedConsent?.category);
  ok('the guardian details reach the register', (storedConsent?.description || '').includes('Guardian: Sunita Pandey'));
  ok('the record starts in the received state', storedConsent?.status === 'received', storedConsent?.status);

  const removalRes = await post('/api/complaints', removalBody(), { 'x-forwarded-for': '10.9.9.9' });
  const removal = await removalRes.json();
  ok('removal request is accepted', removalRes.status === 201, `status ${removalRes.status}`);
  const storedRemoval = await Complaint.findOne({ where: { reference: removal.reference } });
  ok('the removal record keeps its own category', storedRemoval?.category === 'photo_removal', storedRemoval?.category);

  const badCategory = await post('/api/complaints', consentBody({ category: 'photo' }), { 'x-forwarded-for': '10.9.9.8' });
  ok('an unknown category is rejected', badCategory.status === 400, `status ${badCategory.status}`);

  const noContact = await post('/api/complaints', consentBody({ email: '', phone: '' }), { 'x-forwarded-for': '10.9.9.7' });
  ok('a request without a contact is rejected', noContact.status === 400, `status ${noContact.status}`);

  const trackRes = await post('/api/complaints/track', { reference: consent.reference, contact: 'sunita@example.com' });
  const tracked = await trackRes.json();
  ok('the guardian can track the consent by reference', trackRes.status === 200 && tracked.status === 'received', `status ${trackRes.status}`);

  console.log('\nRate limit:');
  const bodies = [1, 2, 3, 4, 5].map((n) => consentBody({ subject: `Photo consent — test ${n} — event` }));
  for (const body of bodies) await post('/api/complaints', body, { 'x-forwarded-for': '10.9.9.6' });
  const blocked = await post('/api/complaints', consentBody(), { 'x-forwarded-for': '10.9.9.6' });
  ok('the sixth request from one address is throttled', blocked.status === 429, `status ${blocked.status}`);

  server.close();
  await sequelize.close();
  console.log(`\n${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
