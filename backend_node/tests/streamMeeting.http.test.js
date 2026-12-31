// Integration test: the video call booked against each public stream.
// Real routes, real Sequelize models, in-memory Postgres (pg-mem). Nothing mocked.
//
//   node backend_node/tests/streamMeeting.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.interceptQueries((sql) => {
  if (/CREATE TYPE/i.test(sql)) return [];
  if (sql.includes('pg_enum') && /typname='enum_/.test(sql)) return [];
  if (/DROP TYPE IF EXISTS "public"\."enum_/.test(sql)) return [];
  return null;
});
const pgAdapter = mem.adapters.createPg();
const realPgPath = require.resolve('pg');
require(realPgPath);
require.cache[realPgPath].exports = { ...require.cache[realPgPath].exports, Client: pgAdapter.Client, Pool: pgAdapter.Pool };

const express = require('express');
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Volunteer = require('../models/Volunteer');
const Member = require('../models/Member');
const Donor = require('../models/Donor');
const Interest = require('../models/Interest');
const meetingRoutes = require('../routes/streamMeetingRoutes');

let passed = 0; let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

async function main() {
  // pg-mem has no ENUM type; these columns are only ever read back as text here.
  Object.values(sequelize.models).forEach((model) => {
    Object.values(model.rawAttributes).forEach((attribute) => {
      if (attribute.type && attribute.type.key === 'ENUM') attribute.type = DataTypes.STRING(40);
      // pg-mem cannot read a DECIMAL precision/scale pair (the donor amount).
      if (attribute.type && attribute.type.key === 'DECIMAL') attribute.type = DataTypes.FLOAT;
    });
  });
  await Volunteer.sync();
  await Member.sync();
  await Donor.sync();
  await Interest.sync();

  const app = express();
  app.use(express.json());
  app.use('/api', meetingRoutes);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const admin = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json' };
  const post = (p, body, headers = admin) => fetch(base + p, { method: 'POST', headers, body: JSON.stringify(body) });
  const get = (p, headers = admin) => fetch(base + p, { headers });
  const del = (p, headers = admin) => fetch(base + p, { method: 'DELETE', headers });

  const volunteer = await Volunteer.create({ fullName: 'Ramesh Pandey', email: 'ramesh@example.com', phone: '9372711674' });
  const member = await Member.create({ fullName: 'Sunita Verma', email: 'sunita@example.com', phone: '9800000000', memberType: 'general' });
  const donor = await Donor.create({ fullName: 'Anil Gupta', email: 'anil@example.com', phone: '9811111111' });
  const interest = await Interest.create({ interestType: 'partner', fullName: 'CSR Desk', email: 'csr@example.com', phone: '9822222222', message: 'CSR enquiry' });

  console.log('\nThe register is closed to anyone without the office token:');
  ok('booking needs the admin token', (await post(`/api/admin/registers/volunteer/${volunteer.id}/meeting`, { sendEmail: false }, { 'Content-Type': 'application/json' })).status === 401);
  ok('the meeting register needs the admin token', (await get('/api/admin/registers/meetings', {})).status === 401);

  console.log('\nA stream is chosen by the register, not by the caller:');
  ok('an unknown stream is refused', (await post(`/api/admin/registers/aliens/${volunteer.id}/meeting`, { sendEmail: false })).status === 400);
  ok('a missing record is refused', (await post('/api/admin/registers/volunteer/11111111-1111-1111-1111-111111111111/meeting', { sendEmail: false })).status === 404);

  console.log('\nWith no link supplied the office gets a working room:');
  const booked = await post(`/api/admin/registers/volunteer/${volunteer.id}/meeting`, { when: '2026-12-31T11:30', sendEmail: false });
  const bookedBody = await booked.json();
  ok('the booking succeeds', booked.status === 200, `HTTP ${booked.status}`);
  ok('a room link is created', /^https:\/\/meet\.jit\.si\/SSF-VOL-RAMESH-PANDEY-[a-f0-9]{6}$/.test(bookedBody.meetingLink || ''), bookedBody.meetingLink);
  ok('the link is stored on the record', (await volunteer.reload()).meetingLink === bookedBody.meetingLink);
  ok('the booked time is stamped', Boolean((await volunteer.reload()).meetingAt));
  ok('a WhatsApp message is prepared', /^https:\/\/wa\.me\/919372711674\?text=/.test(bookedBody.whatsappUrl || ''), bookedBody.whatsappUrl);
  ok('the call shows in the meeting register', (await (await get('/api/admin/registers/meetings')).json()).data.some((row) => row.stream === 'volunteer' && row.name === 'Ramesh Pandey'));

  console.log('\nA pasted Google Meet link is kept exactly as given:');
  const meet = 'https://meet.google.com/abc-defg-hij';
  const pasted = await post(`/api/admin/registers/member/${member.id}/meeting`, { link: meet, sendEmail: false });
  ok('the pasted link is stored unchanged', (await pasted.json()).meetingLink === meet);
  ok('the record carries it', (await member.reload()).meetingLink === meet);

  console.log('\nA malformed link is refused instead of silently replaced:');
  ok('a bare room code is rejected', (await post(`/api/admin/registers/donor/${donor.id}/meeting`, { link: 'abc-defg-hij', sendEmail: false })).status === 400);
  ok('nothing was written to the donor', (await donor.reload()).meetingLink === null);

  console.log('\nEvery stream owns its own meeting:');
  const csr = await post(`/api/admin/registers/interest/${interest.id}/meeting`, { sendEmail: false });
  ok('a CSR enquiry can be booked', csr.status === 200, `HTTP ${csr.status}`);
  const all = (await (await get('/api/admin/registers/meetings')).json()).data;
  ok('the register lists all booked streams', ['volunteer', 'member', 'interest'].every((stream) => all.some((row) => row.stream === stream)), all.map((row) => row.stream).join(','));
  ok('one stream can be read alone', (await (await get('/api/admin/registers/meetings?stream=member')).json()).data.every((row) => row.stream === 'member'));

  console.log('\nA meeting can be taken back:');
  const cleared = await del(`/api/admin/registers/member/${member.id}/meeting`);
  ok('the meeting is cleared', cleared.status === 200 && (await member.reload()).meetingLink === null);
  ok('it leaves the register', !(await (await get('/api/admin/registers/meetings')).json()).data.some((row) => row.stream === 'member'));

  console.log(`\n${passed} passed, ${failed} failed`);
  server.close();
  await sequelize.close();
  process.exit(failed ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
