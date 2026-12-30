// Integration test: the money path — donor registration → Razorpay payment
// link → signed callback → confirmed donation → campaign progress.
//
// This is the one flow where a silent break costs real rupees, so it runs the
// real express router and the real Sequelize models against an in-memory
// Postgres (pg-mem). Only the outbound Razorpay HTTP call is replaced, because
// the test must never touch a live payment account.
//
//   node backend_node/tests/donations.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';
process.env.RAZORPAY_KEY_ID = 'rzp_test_key';
process.env.RAZORPAY_KEY_SECRET = 'test-secret';
process.env.FRONTEND_URL = 'https://swastiksrijan.org';
delete process.env.BREVO_API_KEY;
delete process.env.EMAIL_USER;
delete process.env.GMAIL_USER;
delete process.env.EMAIL_PASS;
delete process.env.GMAIL_APP_PASSWORD;

const crypto = require('crypto');
const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.registerEnum('enum_Donors_paymentStatus', ['pending', 'paid', 'failed', 'offline']);
mem.public.registerEnum('enum_Donors_status', ['new', 'contacted', 'completed']);
let rewritingDecimals = false;
mem.public.interceptQueries((sql) => {
  if (sql.includes('pg_enum') && /typname='enum_/.test(sql)) return [];
  if (/DROP TYPE IF EXISTS "public"\."enum_/.test(sql)) return [];
  if (!rewritingDecimals && /DECIMAL\(\s*\d+\s*,\s*\d+\s*\)/i.test(sql)) {
    rewritingDecimals = true;
    try { mem.public.none(sql.replace(/DECIMAL\(\s*\d+\s*,\s*\d+\s*\)/gi, 'NUMERIC')); } finally { rewritingDecimals = false; }
    return [];
  }
  return null;
});
const pgAdapter = mem.adapters.createPg();
const realPgPath = require.resolve('pg');
require(realPgPath);
require.cache[realPgPath].exports = { ...require.cache[realPgPath].exports, Client: pgAdapter.Client, Pool: pgAdapter.Pool };

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass += 1; console.log(`  \u2713 ${name}`); }
  else { fail += 1; console.log(`  \u2717 ${name} ${extra}`); }
};

// Razorpay is the only thing faked: every request that is not addressed to
// api.razorpay.com goes through the real global fetch.
const realFetch = globalThis.fetch;
const razorpayCalls = [];
let razorpayReply = { ok: true, body: {} };
globalThis.fetch = async (url, options) => {
  if (String(url).startsWith('https://api.razorpay.com')) {
    razorpayCalls.push({ url: String(url), body: options?.body ? JSON.parse(options.body) : null, auth: options?.headers?.Authorization });
    return {
      ok: razorpayReply.ok,
      status: razorpayReply.ok ? 200 : 400,
      json: async () => razorpayReply.body,
    };
  }
  return realFetch(url, options);
};

const signatureFor = (payload) => crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(payload).digest('hex');

async function main() {
  const express = require('express');
  const { sequelize } = require('../models/social');
  const Donor = require('../models/Donor');
  // The mailer queues every message here when no provider is configured; the
  // table must exist or each send logs a stack trace.
  require('../models/EmailOutbox');
  await sequelize.sync({ force: true });

  const app = express();
  app.use(express.json());
  app.use('/api', require('../routes/donorRoutes'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;

  const json = (p) => realFetch(base + p).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));
  const send = (p, method, body) => realFetch(base + p, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
    .then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));

  try {
    console.log('\nDonor registration validation:');
    const missing = await send('/api/donor', 'POST', { fullName: 'No Contact' });
    ok('name/email/phone are required', missing.status === 400 && /required/i.test(missing.body.message), JSON.stringify(missing.body));
    const badEmail = await send('/api/donor', 'POST', { fullName: 'A', email: 'not-an-email', phone: '9876543210' });
    ok('an invalid email is rejected', badEmail.status === 400 && /valid email/i.test(badEmail.body.message), JSON.stringify(badEmail.body));
    const badPhone = await send('/api/donor', 'POST', { fullName: 'A', email: 'a@example.com', phone: '12' });
    ok('an invalid phone is rejected', badPhone.status === 400 && /mobile/i.test(badPhone.body.message), JSON.stringify(badPhone.body));
    const badPan = await send('/api/donor', 'POST', { fullName: 'A', email: 'a@example.com', phone: '9876543210', pan: '123' });
    ok('an invalid PAN is rejected', badPan.status === 400 && /PAN/i.test(badPan.body.message), JSON.stringify(badPan.body));
    ok('nothing was written for a rejected form', (await Donor.count()) === 0);

    console.log('\nDonor registration:');
    const created = await send('/api/donor', 'POST', {
      fullName: 'Meera Sharma', email: 'meera@example.com', phone: '98765 43210',
      donationPurpose: 'Education & Digital Education', amount: 5000, pan: 'aakas7123h', city: 'Rewa',
    });
    ok('a complete form is accepted', created.status === 201 && created.body.status === 'success', JSON.stringify(created.body).slice(0, 160));
    ok('the donor gets a reference id', /^SSF-DON-\d{4}-\d{4}$/.test(String(created.body.donorId)), String(created.body.donorId));
    const donor = await Donor.findOne({ where: { donorId: created.body.donorId } });
    ok('phone is stored as digits only', donor.phone === '9876543210', donor.phone);
    ok('email is lower-cased', donor.email === 'meera@example.com', donor.email);
    ok('PAN is upper-cased', donor.pan === 'AAKAS7123H', String(donor.pan));
    ok('an online donor starts as pending', donor.paymentStatus === 'pending', donor.paymentStatus);
    ok('no donation is counted before payment', (await json('/api/public/donation-summary')).body.confirmedAmount === 0);

    console.log('\nRazorpay payment link:');
    const unknown = await send('/api/donor/payment-link', 'POST', { donorId: 'SSF-DON-9999' });
    ok('an unknown donor reference is refused', unknown.status === 404, JSON.stringify(unknown.body));
    const tooSmall = await send('/api/donor/payment-link', 'POST', { donorId: donor.donorId, amount: 5 });
    ok('an amount under ₹10 is refused', tooSmall.status === 400 && /between/i.test(tooSmall.body.message), JSON.stringify(tooSmall.body));
    const noRef = await send('/api/donor/payment-link', 'POST', {});
    ok('a missing reference is refused', noRef.status === 400, JSON.stringify(noRef.body));

    razorpayReply = { ok: true, body: { id: 'plink_TEST123', short_url: 'https://rzp.io/i/TEST123' } };
    const link = await send('/api/donor/payment-link', 'POST', { donorId: donor.donorId });
    ok('a link is issued', link.status === 200 && link.body.paymentUrl === 'https://rzp.io/i/TEST123', JSON.stringify(link.body).slice(0, 160));
    ok('the amount goes to Razorpay in paise', razorpayCalls[0]?.body?.amount === 500000, String(razorpayCalls[0]?.body?.amount));
    ok('the link carries the donor reference', razorpayCalls[0]?.body?.notes?.donor_ref === donor.donorId, JSON.stringify(razorpayCalls[0]?.body?.notes));
    ok('the callback points at our own API', /\/api\/donor-payment-callback$/.test(String(razorpayCalls[0]?.body?.callback_url)), String(razorpayCalls[0]?.body?.callback_url));
    await donor.reload();
    ok('the link id is stored on the donor', donor.paymentLinkId === 'plink_TEST123', String(donor.paymentLinkId));

    console.log('\nSigned callback:');
    const payload = 'plink_TEST123|SSF-DON-1|paid|pay_TESTPAY1';
    const tampered = await realFetch(`${base}/api/donor-payment-callback?razorpay_payment_id=pay_TESTPAY1&razorpay_payment_link_id=plink_TEST123&razorpay_payment_link_reference_id=SSF-DON-1&razorpay_payment_link_status=paid&razorpay_signature=deadbeef`, { redirect: 'manual' })
      .then((r) => ({ status: r.status, location: r.headers.get('location') }));
    ok('a forged signature is rejected', String(tampered.location || '').includes('donation=invalid'), String(tampered.location));
    await donor.reload();
    ok('a forged callback leaves the donation unpaid', donor.paymentStatus === 'pending', donor.paymentStatus);

    const unpaid = await realFetch(`${base}/api/donor-payment-callback?razorpay_payment_id=pay_TESTPAY1&razorpay_payment_link_id=plink_TEST123&razorpay_payment_link_reference_id=SSF-DON-1&razorpay_payment_link_status=created&razorpay_signature=${signatureFor('plink_TEST123|SSF-DON-1|created|pay_TESTPAY1')}`, { redirect: 'manual' })
      .then((r) => ({ location: r.headers.get('location') }));
    ok('an unpaid link is not confirmed', String(unpaid.location || '').includes('donation=pending'), String(unpaid.location));

    const paid = await realFetch(`${base}/api/donor-payment-callback?razorpay_payment_id=pay_TESTPAY1&razorpay_payment_link_id=plink_TEST123&razorpay_payment_link_reference_id=SSF-DON-1&razorpay_payment_link_status=paid&razorpay_signature=${signatureFor(payload)}`, { redirect: 'manual' })
      .then((r) => ({ location: r.headers.get('location') }));
    ok('a genuine paid callback confirms the donation', String(paid.location || '').includes('donation=paid'), String(paid.location));
    await donor.reload();
    ok('the donor is marked paid', donor.paymentStatus === 'paid', donor.paymentStatus);
    ok('the payment id is recorded', donor.paymentId === 'pay_TESTPAY1', String(donor.paymentId));
    ok('a receipt reference is minted', /^SSF-DONCERT-\d{4}-\d{4}$/.test(String(donor.certId)), String(donor.certId));

    const callsBefore = razorpayCalls.length;
    const paidLink = await send('/api/donor/payment-link', 'POST', { donorId: donor.donorId });
    ok('an already-paid donor is not charged twice', paidLink.status === 200 && paidLink.body.status === 'paid', JSON.stringify(paidLink.body).slice(0, 120));
    ok('no second Razorpay link is created', razorpayCalls.length === callsBefore, String(razorpayCalls.length));

    console.log('\nPublic figures follow the confirmed payment:');
    const summary = await json('/api/public/donation-summary');
    ok('the confirmed total includes the donation', summary.body.confirmedAmount === 5000 && summary.body.confirmedDonations === 1, JSON.stringify(summary.body));
    const campaigns = await json('/api/public/campaigns');
    const education = (campaigns.body.campaigns || []).find((c) => c.slug === 'education-dadar-pilot');
    ok('the matching campaign bar moved', education && education.raised === 5000 && education.percent === 5, JSON.stringify(education));
    const health = (campaigns.body.campaigns || []).find((c) => c.slug === 'health-wellbeing');
    ok('an unrelated campaign stays at zero', health && health.raised === 0, JSON.stringify(health));
    ok('overall raised matches the payment', campaigns.body.overall?.raised === 5000, JSON.stringify(campaigns.body.overall));

    console.log('\nReconciler (donor paid inside the UPI app and never came back):');
    const { reconcilePendingDonations } = require('../services/donorConfirm');
    const silent = await send('/api/donor', 'POST', { fullName: 'Silent Donor', email: 'silent@example.com', phone: '9000000001', donationPurpose: 'Health & Wellbeing', amount: 1500 });
    const silentDonor = await Donor.findOne({ where: { donorId: silent.body.donorId } });
    await silentDonor.update({ paymentLinkId: 'plink_SILENT', paymentStatus: 'pending' });
    const fakeFetch = async () => ({ ok: true, status: 200, json: async () => ({ id: 'plink_SILENT', status: 'paid', amount_paid: 150000, payments: [{ payment_id: 'pay_SILENT1' }] }) });
    const run1 = await reconcilePendingDonations({ fetchImpl: fakeFetch });
    ok('the reconciler confirms the silent payment', run1.confirmed === 1, JSON.stringify(run1));
    await silentDonor.reload();
    ok('the silent donor is now paid', silentDonor.paymentStatus === 'paid' && silentDonor.paymentId === 'pay_SILENT1', `${silentDonor.paymentStatus}/${silentDonor.paymentId}`);
    const run2 = await reconcilePendingDonations({ fetchImpl: fakeFetch });
    ok('a second reconcile run changes nothing', run2.checked === 0 && run2.confirmed === 0, JSON.stringify(run2));
    const after = await json('/api/public/donation-summary');
    ok('the public total counts both donations', after.body.confirmedAmount === 6500 && after.body.confirmedDonations === 2, JSON.stringify(after.body));

    console.log('\nOffline (UPI / bank transfer) donors:');
    const offline = await send('/api/donor', 'POST', { fullName: 'Offline Donor', email: 'offline@example.com', phone: '9000000002', paymentMode: 'upi', amount: 700 });
    const offlineDonor = await Donor.findOne({ where: { donorId: offline.body.donorId } });
    ok('an offline donor is not marked paid by itself', offlineDonor.paymentStatus === 'offline', offlineDonor.paymentStatus);
    ok('offline money is not counted until an admin confirms it', (await json('/api/public/donation-summary')).body.confirmedAmount === 6500);
    const wrongRoute = await realFetch(`${base}/api/admin/donors/${offlineDonor.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' }, body: JSON.stringify({ status: 'contacted' }) })
      .then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));
    ok('the pipeline status endpoint moves the follow-up status', wrongRoute.status === 200 && wrongRoute.body.donor?.status === 'contacted', JSON.stringify(wrongRoute.body).slice(0, 140));
    const anonymous = await realFetch(`${base}/api/admin/donors/${offlineDonor.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paymentStatus: 'paid' }) }).then((r) => r.status);
    ok('an anonymous admin write is refused', anonymous === 401, String(anonymous));
    const admin = await realFetch(`${base}/api/admin/donors/${offlineDonor.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' }, body: JSON.stringify({ paymentStatus: 'paid' }) })
      .then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));
    ok('an admin can confirm an offline payment', admin.status === 200 && admin.body.donor?.paymentStatus === 'paid', JSON.stringify(admin.body).slice(0, 140));
    ok('the offline receipt reference is minted on confirmation', /^SSF-DONCERT-\d{4}-\d{4}$/.test(String(admin.body.donor?.certId)), String(admin.body.donor?.certId));
    const badStatus = await realFetch(`${base}/api/admin/donors/${offlineDonor.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' }, body: JSON.stringify({ paymentStatus: 'refunded' }) }).then((r) => r.status);
    ok('an unknown payment status is refused', badStatus === 400, String(badStatus));
    const finalSummary = await json('/api/public/donation-summary');
    ok('the confirmed offline payment now counts', finalSummary.body.confirmedAmount === 7200, JSON.stringify(finalSummary.body));
  } finally {
    server.close();
    globalThis.fetch = realFetch;
  }
}

main().then(() => {
  console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}).catch((error) => {
  console.error('\nTEST CRASH:', error);
  process.exit(1);
});
