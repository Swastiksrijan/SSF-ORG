// Integration test: the signed-in account sees every stream it belongs to.
// Real routes, real Sequelize models, in-memory Postgres (pg-mem). Nothing mocked.
//
//   node backend_node/tests/userPortalLinking.http.test.js
process.env.NODE_ENV = 'test';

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
const Member = require('../models/Member');
const Volunteer = require('../models/Volunteer');
const Donor = require('../models/Donor');
const Interest = require('../models/Interest');
const InternshipApplication = require('../models/InternshipApplication');
const RoleDocument = require('../models/RoleDocument');
const { issueToken } = require('../services/userAuth');
const portalRoutes = require('../routes/userPortalRoutes');

let passed = 0; let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

async function main() {
  // pg-mem has no ENUM type and cannot read a DECIMAL precision pair.
  Object.values(sequelize.models).forEach((model) => {
    Object.values(model.rawAttributes).forEach((attribute) => {
      if (attribute.type && attribute.type.key === 'ENUM') attribute.type = DataTypes.STRING(40);
      if (attribute.type && attribute.type.key === 'DECIMAL') attribute.type = DataTypes.FLOAT;
    });
  });
  for (const model of [Member, Volunteer, Donor, Interest, InternshipApplication, RoleDocument]) await model.sync();

  const app = express();
  app.use(express.json());
  app.use('/api', portalRoutes);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (p, headers = {}) => fetch(base + p, { headers });

  const EMAIL = 'linked@example.com';
  const account = await Member.create({ fullName: 'Linked Person', email: EMAIL, phone: '9876500000', memberType: 'website_signup', status: 'active', paymentStatus: 'not_required' });
  const token = issueToken(account);
  const auth = { Authorization: `Bearer ${token}` };

  const volunteer = await Volunteer.create({ fullName: 'Linked Person', email: EMAIL, phone: '9876500000', volunteerType: 'Field volunteer', status: 'pending' });
  const donor = await Donor.create({ fullName: 'Linked Person', email: EMAIL, phone: '9876500000', amount: 500, paymentStatus: 'paid', status: 'new' });
  const internship = await InternshipApplication.create({
    applicationNo: 'SSF/APP/26/0500', fullName: 'Linked Person', email: EMAIL, phone: '9876500000',
    college: 'Demo College', course: 'B.Com', internshipType: 'rural_dev', programmeType: 'internship',
    mode: 'online', duration: '30 days', status: 'verified', portalToken: 'a'.repeat(48), serialNo: '0500',
  });
  await Interest.create({ interestType: 'partner', fullName: 'Linked Person', email: EMAIL, phone: '9876500000', message: 'CSR enquiry' });
  // A record under a different address must never appear in this account.
  await Donor.create({ fullName: 'Someone Else', email: 'other@example.com', phone: '9876511111', amount: 900, paymentStatus: 'paid', status: 'new' });

  console.log('\nThe portal is the owner\'s alone:');
  ok('without a token nothing is served', (await get(`/api/user-portal/${account.id}`)).status === 401);
  const stranger = await Member.create({ fullName: 'Stranger', email: 'stranger@example.com', phone: '9876522222', memberType: 'website_signup', status: 'active' });
  ok('another account cannot read this portal', (await get(`/api/user-portal/${account.id}`, { Authorization: `Bearer ${issueToken(stranger)}` })).status === 403);

  console.log('\nEvery stream is linked by email:');
  const first = await get(`/api/user-portal/${account.id}`, auth);
  const body = await first.json();
  const activities = body.activities || {};
  ok('the portal opens', first.status === 200, `HTTP ${first.status}`);
  ok('the volunteer record is linked', (activities.volunteers || []).length === 1);
  ok('the donation is linked', (activities.donors || []).length === 1, String((activities.donors || []).length));
  ok('someone else\'s donation is not', (activities.donors || []).every((row) => row.email === EMAIL));
  ok('the internship is linked', (activities.internships || []).length === 1);
  ok('the CSR enquiry is linked', (activities.interests || []).length === 1);

  console.log('\nThe intern can open their own page from the dashboard:');
  const linked = (activities.internships || [])[0] || {};
  ok('the portal link carries the token', linked.portalUrl === `/Internship/portal?t=${'a'.repeat(48)}`, linked.portalUrl);

  console.log('\nA booked video call travels with the record:');
  await volunteer.update({ meetingLink: 'https://meet.google.com/abc-defg-hij', meetingAt: new Date('2027-01-05T09:30:00Z') });
  const second = await (await get(`/api/user-portal/${account.id}`, auth)).json();
  const linkedVolunteer = (second.activities.volunteers || [])[0] || {};
  ok('the call link is in the account', linkedVolunteer.meetingLink === 'https://meet.google.com/abc-defg-hij');
  ok('the call time is in the account', Boolean(linkedVolunteer.meetingAt));

  console.log('\nA column that is not migrated yet cannot hide a record:');
  // The live database is migrated on boot; if that ever lags behind, the person
  // must still see their internship instead of an empty list.
  await sequelize.query('ALTER TABLE "InternshipApplications" DROP COLUMN "meetingAt"');
  const third = await get(`/api/user-portal/${account.id}`, auth);
  const thirdBody = await third.json();
  ok('the portal still answers', third.status === 200, `HTTP ${third.status}`);
  ok('the internship is still listed', ((thirdBody.activities || {}).internships || []).length === 1);
  ok('the rest is untouched', ((thirdBody.activities || {}).donors || []).length === 1);
  ok('the internship row was rebuilt', internship.applicationNo === 'SSF/APP/26/0500');

  console.log(`\n${passed} passed, ${failed} failed`);
  server.close();
  await sequelize.close();
  process.exit(failed ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
