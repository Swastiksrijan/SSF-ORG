// Public committee roster for /Team.
//
// The page used to carry a hard-coded list, so changing an office bearer meant
// editing React and redeploying the frontend. The IMS Managing Committee
// register is the real record (edited at /ims/r/committeeMembers), so the page
// now reads it here. When the register is empty or unreachable the frontend
// falls back to its built-in list rather than showing an empty team page.
const express = require('express');
const router = express.Router();
const { models } = require('../models/ims');
const { databaseUnavailableResponse } = require('../services/dbHealth');

// Constitutional order of precedence, not alphabetical: the President leads.
const POSITION_RANK = [
    'president', 'vice president', 'secretary', 'joint secretary', 'treasurer',
    'organising secretary', 'executive member', 'member'
];
const rankOf = (position) => {
    const key = String(position || '').trim().toLowerCase();
    const index = POSITION_RANK.indexOf(key);
    return index === -1 ? POSITION_RANK.length : index;
};

// DATEONLY columns come back as Date objects from some drivers; the page only
// ever wants YYYY-MM-DD.
const day = (value) => {
    if (!value) return null;
    return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
};

const locationOf = (person) => {
    const parts = [person.city, person.state].map((v) => String(v || '').trim()).filter(Boolean);
    return parts.length ? parts.join(', ') : null;
};

router.get('/public/team', async (_req, res) => {
    try {
        const committee = await models.ImsCommittee.findOne({
            where: { isCurrent: true },
            order: [['termStart', 'DESC']],
        });
        if (!committee) return res.json({ members: [], source: 'empty', generatedAt: new Date().toISOString() });

        const rows = await models.ImsCommitteeMember.findAll({
            where: { committeeId: committee.id },
            order: [['id', 'ASC']],
        });
        const active = rows.filter((row) => String(row.status || 'active').toLowerCase() === 'active');
        const persons = await models.ImsPerson.findAll({
            where: { id: active.map((row) => row.personId).filter(Boolean) },
        });
        const byId = new Map(persons.map((person) => [person.id, person]));

        const members = active
            .map((row) => {
                const person = byId.get(row.personId);
                if (!person) return null;
                return {
                    id: row.id,
                    name: person.fullName,
                    nameHi: person.fullNameHi || null,
                    position: row.position || 'Member',
                    responsibility: row.responsibility || null,
                    location: locationOf(person),
                    photoUrl: person.photoUrl || null,
                    fromDate: day(row.fromDate),
                };
            })
            .filter(Boolean)
            .sort((a, b) => rankOf(a.position) - rankOf(b.position) || String(a.name).localeCompare(String(b.name)));

        res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return res.json({
            members,
            source: members.length ? 'ims' : 'empty',
            term: { name: committee.name, termStart: day(committee.termStart), termEnd: day(committee.termEnd) },
            generatedAt: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Public team roster error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        // The page must never break because the register is unreachable.
        return res.status(200).json({ members: [], source: 'unavailable', generatedAt: new Date().toISOString() });
    }
});

module.exports = router;
