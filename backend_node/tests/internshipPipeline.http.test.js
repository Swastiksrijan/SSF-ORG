// Integration test: the internship pipeline from application to certificate.
// Real routes, real Sequelize models, in-memory Postgres (pg-mem). Nothing mocked.
//
//   node backend_node/tests/internshipPipeline.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.interceptQueries((sql) => {
  // sequelize wraps enum creation in a DO block that pg-mem cannot parse.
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
const sequelize = require('../config/database');
const InternshipApplication = require('../models/InternshipApplication');
const InternshipAttendance = require('../models/InternshipAttendance');
const InternshipDailyReport = require('../models/InternshipDailyReport');
const InternshipVerification = require('../models/InternshipVerification');
const { router: pipeline } = require('../routes/internshipPipelineRoutes');
const internshipRoutes = require('../routes/internshipRoutes');
const documentRoutes = require('../routes/userDocumentRoutes');

let passed = 0; let failed = 0;
// Serials carry the current year, so a test must never hard-code one.
const YR = String(new Date().getFullYear());
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

// pg-mem has no ENUM type, and the models under test only ever store these
// columns as text, so the columns are created as VARCHAR for the test database.
const { DataTypes } = require('sequelize');
function flattenEnums() {
  Object.values(sequelize.models).forEach((model) => {
    Object.values(model.rawAttributes).forEach((attribute) => {
      if (attribute.type && attribute.type.key === 'ENUM') attribute.type = DataTypes.STRING(40);
    });
  });
}

async function main() {
  flattenEnums();
  // Only the three internship tables are needed; the other models in the route
  // graph carry column types pg-mem cannot build and are never queried here.
  await InternshipApplication.sync();
  await InternshipAttendance.sync();
  await InternshipDailyReport.sync();
  await InternshipVerification.sync();
  const app = express();
  app.use(express.json());
  app.use('/api', pipeline);
  app.use('/api', documentRoutes);
  app.use('/api', internshipRoutes);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const admin = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json' };
  const json = { 'Content-Type': 'application/json' };
  const post = (p, body, headers = admin) => fetch(base + p, { method: 'POST', headers, body: JSON.stringify(body) });
  const get = (p, headers = admin) => fetch(base + p, { headers });
  const del = (p, headers = admin) => fetch(base + p, { method: 'DELETE', headers });

  const row = await InternshipApplication.create({
    applicationNo: 'SSF/APP/26/0001', fullName: 'Aarav Sharma', email: 'aarav@example.com', phone: '9876543210',
    college: 'Rewa College', course: 'B.Com', internshipType: 'rural_dev', programmeType: 'internship',
    mode: 'online', duration: '2 months', status: 'pending',
  });
  const id = row.id;

  console.log('\nOnly the office can move a record:');
  ok('without a token the pipeline is closed', (await post(`/api/admin/internships/${id}/verify`, {}, json)).status === 401);
  ok('a letter cannot come before verification', (await post(`/api/admin/internships/${id}/issue`, { document: 'letter' })).status === 409);
  ok('a meeting note cannot come before verification', (await post(`/api/admin/internships/${id}/feedback`, { outcome: 'selected' })).status === 409);

  console.log('\nVerification reserves the serial and opens the intern page:');
  const verified = await post(`/api/admin/internships/${id}/verify`, { verifiedBy: 'Office' });
  const verifiedBody = await verified.json();
  ok('the record is verified', verified.status === 200 && Boolean(verifiedBody.data.verifiedAt), `HTTP ${verified.status}`);
  ok('serial 0001 is reserved', verifiedBody.data.serialNo === '0001', verifiedBody.data.serialNo);
  ok('the applicant gets a page token', /^[a-f0-9]{48}$/.test(verifiedBody.data.portalToken || ''), String(verifiedBody.data.portalToken || '').slice(0, 10));
  const token = verifiedBody.data.portalToken;

  console.log('\nThe office records what came out of the video call:');
  const feedback = await post(`/api/admin/internships/${id}/feedback`, { outcome: 'on-hold', rating: 9, note: 'Documents pending; call again next week.' });
  const feedbackBody = await feedback.json();
  ok('the meeting note is saved', feedback.status === 200 && feedbackBody.data.meetingOutcome === 'on-hold', `HTTP ${feedback.status}`);
  ok('the rating stays inside 1-5', feedbackBody.data.meetingFeedbackRating === 5, String(feedbackBody.data.meetingFeedbackRating));
  const feedbackPortal = await (await get(`/api/internship/portal?t=${token}`, {})).json();
  ok('the applicant sees the same note', feedbackPortal.data.meetingFeedback?.outcome === 'on-hold' && /Documents pending/.test(feedbackPortal.data.meetingFeedback?.note || ''), JSON.stringify(feedbackPortal.data.meetingFeedback));

  console.log('\nThe selection letter is issued, then acknowledged by the intern:');
  const letter = await post(`/api/admin/internships/${id}/issue`, { document: 'letter', supervisor: 'Dr. Meera' });
  const letterBody = await letter.json();
  ok('the letter number shares the serial', letterBody.data.joiningLetterId === `SSF-ILTR-${YR}-0001`, letterBody.data.joiningLetterId);
  ok('the letter is not accepted yet', !letterBody.data.letterAcceptedAt);

  const portal = await (await get(`/api/internship/portal?t=${token}`, {})).json();
  ok('the intern page opens with the token', portal.status === 'success' && portal.data.stage === 'letter-sent', JSON.stringify(portal).slice(0, 140));
  ok('the letter is listed on the page', portal.data.documents.letter.number === `SSF-ILTR-${YR}-0001`);

  ok('accepting without a name is refused', (await post('/api/internship/portal/letter', { t: token, consent: true }, json)).status === 400);
  ok('accepting without consent is refused', (await post('/api/internship/portal/letter', { t: token, signedName: 'Aarav Sharma' }, json)).status === 400);
  ok('the offer is accepted with a typed name', (await post('/api/internship/portal/letter', { t: token, signedName: 'Aarav Sharma', consent: true }, json)).status === 200);
  const afterAccept = await (await get(`/api/internship/portal?t=${token}`, {})).json();
  ok('the stage moves to accepted', afterAccept.data.stage === 'accepted', afterAccept.data.stage);
  ok('the signature is kept', afterAccept.data.documents.letter.acceptedName === 'Aarav Sharma');
  ok('a second acceptance is refused', (await post('/api/internship/portal/letter', { t: token, signedName: 'Aarav Sharma', consent: true }, json)).status === 409);

  console.log('\nWork is assigned, then the ID card is issued for a fixed period:');
  ok('the assignment is issued after acceptance', (await post(`/api/admin/internships/${id}/issue`, { document: 'assignment' })).status === 200);
  ok('the ID card refuses to be issued without a closing date', (await post(`/api/admin/internships/${id}/issue`, { document: 'id', validFrom: '2026-01-01' })).status === 400);
  ok('a closing date before the start is refused', (await post(`/api/admin/internships/${id}/issue`, { document: 'id', validFrom: '2026-03-01', validTill: '2026-01-01' })).status === 400);
  const idCard = await post(`/api/admin/internships/${id}/issue`, { document: 'id', validFrom: '2026-01-01', validTill: '2026-03-01' });
  const idBody = await idCard.json();
  ok('the ID card is issued', idCard.status === 200 && idBody.data.internId === `SSF-INT-${YR}-0001`, JSON.stringify(idBody).slice(0, 160));
  ok('the card carries the period the office entered', String(idBody.data.validFrom).slice(0, 10) === '2026-01-01' && String(idBody.data.validTill).slice(0, 10) === '2026-03-01', `${idBody.data.validFrom} - ${idBody.data.validTill}`);

  console.log('\nAttendance and daily reports belong to the working period:');
  ok('a future date cannot be marked', (await post('/api/internship/portal/attendance', { t: token, workDate: '2999-01-01' }, json)).status === 400);
  ok('a date outside the card period is refused', (await post('/api/internship/portal/attendance', { t: token, workDate: '2026-09-01' }, json)).status === 400);
  ok('a normal day is marked', [200, 201].includes((await post('/api/internship/portal/attendance', { t: token, workDate: '2026-01-05' }, json)).status));
  ok('a short report is refused', (await post('/api/internship/portal/report', { t: token, workDone: 'nothing' }, json)).status === 400);
  ok('a real report is accepted', (await post('/api/internship/portal/report', { t: token, workDone: 'Visited two villages and recorded 12 beneficiary forms.' }, json)).status === 200);

  console.log('\nThe certificate waits for the closing assessment:');
  ok('a certificate before the assessment is refused', (await post(`/api/admin/internships/${id}/issue`, { document: 'certificate' })).status === 409);
  ok('a rating outside 1-5 is refused', (await post(`/api/admin/internships/${id}/assess`, { rating: 9 })).status === 400);
  ok('the assessment is recorded', (await post(`/api/admin/internships/${id}/assess`, { rating: 5, note: 'Reliable and quick.' })).status === 200);
  const cert = await post(`/api/admin/internships/${id}/issue`, { document: 'certificate' });
  const certBody = await cert.json();
  ok('the certificate is issued', cert.status === 200 && certBody.data.completionCertId === `SSF-ICERT-${YR}-0001`, JSON.stringify(certBody).slice(0, 160));
  const finalPortal = await (await get(`/api/internship/portal?t=${token}`, {})).json();
  ok('the page ends at certified', finalPortal.data.stage === 'certified', finalPortal.data.stage);

  console.log('\nThe intern opens the documents from the same link:');
  const doc = await fetch(`${base}/api/user-document/intern-id/SSF-INT-${YR}-0001?t=${token}`);
  const html = await doc.text();
  ok('the ID card renders for the token holder', doc.status === 200 && /Intern ID/.test(html), `HTTP ${doc.status}`);
  ok('the card prints the no-authority line', /does not confer employment/.test(html));
  ok('the card carries the Secretary signature and seal', /Amit Kumar Pandey/.test(html) && /signature-secretary\.png/.test(html) && /seal-sanstha\.png/.test(html) && /stamp-secretary\.png/.test(html) && /सचिव/.test(html));
  ok('a wrong token gets nothing', (await fetch(`${base}/api/user-document/intern-id/SSF-INT-${YR}-0001?t=${'f'.repeat(48)}`)).status === 403);
  ok('the token opens nothing outside the internship documents', (await fetch(`${base}/api/user-document/membership-certificate/SSF-MCERT-2026-0001?t=${token}`)).status >= 400);

  console.log('\nThe office sees the work record:');
  const work = await (await get(`/api/admin/internships/${id}/work`)).json();
  ok('attendance is counted', work.data.summary.presentDays === 1, JSON.stringify(work.data.summary));
  ok('reports are counted', work.data.summary.reportsSubmitted === 1);

  console.log('\nVerification of the issued numbers:');
  const idVerify = await (await fetch(`${base}/api/verify/SSF-INT-${YR}-0001`)).json();
  ok('the intern ID verifies', idVerify.valid === true && idVerify.name === 'Aarav Sharma', JSON.stringify(idVerify).slice(0, 120));
  const certVerify = await (await fetch(`${base}/api/verify/SSF-ICERT-${YR}-0001`)).json();
  ok('the certificate verifies', certVerify.valid === true && certVerify.type === 'Internship Completion Certificate', JSON.stringify(certVerify).slice(0, 140));

  console.log('\nThe paper slip is the verification, so saving it moves the record on:');
  const second = await InternshipApplication.create({
    applicationNo: 'SSF/APP/26/0002', fullName: 'Ira Verma', email: 'ira@example.com', phone: '9812345670',
    college: 'Rewa College', course: 'B.A.', internshipType: 'women_child', programmeType: 'internship',
    mode: 'online', duration: '1 month', status: 'pending',
  });
  const partial = await post(`/api/admin/internships/${second.id}/verification`, { applicantName: 'Ira Verma', status: 'incomplete' });
  ok('an incomplete slip is accepted', partial.status === 201, `HTTP ${partial.status}`);
  const partialApp = await (await get('/api/admin/internships')).json();
  const stillPending = partialApp.find((r) => r.id === second.id);
  ok('an incomplete slip does not verify the record', !stillPending.verifiedAt && !stillPending.serialNo, JSON.stringify({ verified: stillPending.verifiedAt, serial: stillPending.serialNo }));

  const slip = await post(`/api/admin/internships/${second.id}/verification`, {
    applicantName: 'Ira Verma', status: 'complete', medium: 'online', platform: 'Google Meet',
    verifiedTime: '4:00 pm', idType: 'aadhaar', idLast4: '4321', verifierName: 'Office Desk', consentAccepted: true,
  });
  const slipBody = await slip.json();
  ok('the completed slip is saved', [200, 201].includes(slip.status) && /^SSF\/VER\//.test(slipBody.data?.verificationNo || ''), `HTTP ${slip.status} ${slipBody.data?.verificationNo || ''}`);
  const afterSlip = (await (await get('/api/admin/internships')).json()).find((r) => r.id === second.id);
  ok('the slip verifies the record', Boolean(afterSlip.verifiedAt), JSON.stringify(afterSlip.verifiedAt));
  ok('the serial is reserved with the slip', afterSlip.serialNo === '0002', afterSlip.serialNo);
  ok('the applicant gets a page token from the slip', /^[a-f0-9]{48}$/.test(afterSlip.portalToken || ''), String(afterSlip.portalToken || '').slice(0, 8));

  console.log('\nThe last column closes a record without losing it:');
  const third = await InternshipApplication.create({
    applicationNo: 'SSF/APP/26/0099', fullName: 'Test Entry', email: 'test@example.com', phone: '9000000099',
    college: 'Rewa College', course: 'B.Com',
    internshipType: 'rural_dev', programmeType: 'internship', mode: 'online', duration: '30 days', status: 'pending',
  });
  ok('a live record cannot be deleted', (await del(`/api/admin/internships/${third.id}`)).status === 409);
  ok('closing needs a token', (await post(`/api/admin/internships/${third.id}/close`, { note: 'x' }, json)).status === 401);
  ok('closing without a reason is refused', (await post(`/api/admin/internships/${third.id}/close`, {})).status === 400);
  await post(`/api/admin/internships/${third.id}/verify`, { verifiedBy: 'Office' });

  const closed = await post(`/api/admin/internships/${third.id}/close`, { note: 'Test entry, remove from the board.' });
  const closedBody = await closed.json();
  ok('the record is closed with its reason', closed.status === 200 && closedBody.data.status === 'rejected' && /Test entry/.test(closedBody.data.decisionNote), `HTTP ${closed.status}`);
  ok('the closing day is recorded', Boolean(closedBody.data.closedAt));
  ok('the number stays on the closed record', closedBody.data.serialNo === '0003', closedBody.data.serialNo);
  ok('a closed record cannot be verified again', (await post(`/api/admin/internships/${third.id}/verify`, {})).status === 409);
  ok('a closed record cannot receive documents', (await post(`/api/admin/internships/${third.id}/issue`, { document: 'letter' })).status === 409);

  const reopened = await post(`/api/admin/internships/${third.id}/reopen`, {});
  const reopenedBody = await reopened.json();
  ok('a closed record can be reopened at the stage it reached', reopened.status === 200 && reopenedBody.data.status === 'reviewed' && !reopenedBody.data.closedAt, `HTTP ${reopened.status} ${reopenedBody.data?.status}`);

  await post(`/api/admin/internships/${third.id}/close`, { note: 'Test entry, remove from the board.' });
  ok('a closed record can be deleted', (await del(`/api/admin/internships/${third.id}`)).status === 200);
  const remaining = await (await get('/api/admin/internships')).json();
  ok('the deleted record left the register', !remaining.some((row) => row.id === third.id));

  server.close();
  await sequelize.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
