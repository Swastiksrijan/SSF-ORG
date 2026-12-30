// Integration test: GET /api/public/team — the roster the /Team page renders.
//
// The IMS Managing Committee register is the record an office edits, so this
// endpoint decides what the public sees: only active members of the current
// committee, in constitutional order, and an empty list (never a 500) when the
// register is empty or the database is unreachable.
//
//   node backend_node/tests/team.http.test.js
process.env.NODE_ENV = 'test';

const { newDb } = require('pg-mem');
const mem = newDb();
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

async function main() {
  const express = require('express');
  const { models } = require('../models/ims');
  for (const Model of Object.values(models)) await Model.sync({ force: true });

  const app = express();
  app.use('/api', require('../routes/publicTeamRoutes'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (p) => fetch(base + p).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));

  try {
    console.log('\nEmpty register:');
    const empty = await get('/api/public/team');
    ok('answers 200 with no members', empty.status === 200 && Array.isArray(empty.body.members) && empty.body.members.length === 0, JSON.stringify(empty.body).slice(0, 120));
    ok('reports the empty source', empty.body.source === 'empty', String(empty.body.source));

    console.log('\nCurrent committee:');
    const committee = await models.ImsCommittee.create({ name: 'Current Managing Committee', termStart: '2025-05-10', termEnd: '2028-05-09', isCurrent: true, status: 'active' });
    const old = await models.ImsCommittee.create({ name: 'Previous Committee', termStart: '2022-05-10', termEnd: '2025-05-09', isCurrent: false, status: 'active' });
    const person = (fullName, extra = {}) => models.ImsPerson.create({ fullName, status: 'active', ...extra });
    const president = await person('Ramesh Pandey', { city: 'Rewa', state: 'Madhya Pradesh', photoUrl: '/uploads/team/president.jpg' });
    const secretary = await person('Amit Kumar Pandey', { city: 'Rewa', state: 'Madhya Pradesh' });
    const executive = await person('Ritesh Kumar Tiwari', { city: 'Mumbai', state: 'Maharashtra' });
    const vice = await person('Preeti Shukla');
    const treasurer = await person('Divya Sharma');
    const former = await person('Old Member');
    const otherCommitteePerson = await person('Not On This Committee');

    const add = (personId, position, extra = {}) => models.ImsCommitteeMember.create({ committeeId: committee.id, personId, position, status: 'active', ...extra });
    await add(executive.id, 'Member');
    await add(secretary.id, 'Secretary');
    await add(president.id, 'President', { responsibility: 'Overall leadership' });
    await add(vice.id, 'Vice President');
    await add(treasurer.id, 'Treasurer');
    await add(former.id, 'Member', { status: 'former' });
    await models.ImsCommitteeMember.create({ committeeId: old.id, personId: otherCommitteePerson.id, position: 'President', status: 'active' });

    const live = await get('/api/public/team');
    ok('reads from the register', live.body.source === 'ims' && live.body.members.length === 5, `${live.body.source}/${live.body.members.length}`);
    ok('the President comes first', live.body.members[0]?.position === 'President' && live.body.members[0]?.name === 'Ramesh Pandey', JSON.stringify(live.body.members[0]));
    ok('office bearers follow in constitutional order', live.body.members.slice(1, 4).map((m) => m.position).join(' > ') === 'Vice President > Secretary > Treasurer', live.body.members.map((m) => m.position).join(','));
    ok('executive members come last', live.body.members[4]?.position === 'Member', live.body.members[4]?.position);
    ok('a former member is not published', !live.body.members.some((m) => m.name === 'Old Member'), live.body.members.map((m) => m.name).join(','));
    ok('another committee is not mixed in', !live.body.members.some((m) => m.name === 'Not On This Committee'));
    ok('responsibility is passed through', live.body.members[0]?.responsibility === 'Overall leadership', String(live.body.members[0]?.responsibility));
    ok('photo is passed through', live.body.members[0]?.photoUrl === '/uploads/team/president.jpg', String(live.body.members[0]?.photoUrl));
    ok('location is assembled from city and state', live.body.members[0]?.location === 'Rewa, Madhya Pradesh', String(live.body.members[0]?.location));
    ok('a member without a location stays null', live.body.members[3]?.location === null, String(live.body.members[3]?.location));
    ok('the term is published', live.body.term?.termEnd === '2028-05-09', JSON.stringify(live.body.term));
    ok('no personal contact data leaks', !/"mobile"|"email"|"pan"|"address"|"dob"|"idNumber"/i.test(JSON.stringify(live.body)), JSON.stringify(live.body).slice(0, 200));

    console.log('\nUnreachable register:');
    const { databaseUnavailableResponse } = require('../services/dbHealth');
    ok('the handler has a fallback path', typeof databaseUnavailableResponse === 'function');
    const broken = await (async () => {
      const original = models.ImsCommittee.findOne;
      models.ImsCommittee.findOne = async () => { throw new Error('connection refused'); };
      try { return await get('/api/public/team'); } finally { models.ImsCommittee.findOne = original; }
    })();
    ok('a database error still answers 200 with no members', broken.status === 200 && broken.body.members.length === 0 && broken.body.source === 'unavailable', JSON.stringify(broken.body).slice(0, 120));
  } finally {
    server.close();
  }
}

main().then(() => {
  console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}).catch((error) => {
  console.error('\nTEST CRASH:', error);
  process.exit(1);
});
