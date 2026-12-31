// Daily safety copy of the register.
//
// Two copies are written every run: one row in RegisterSnapshot (recovers a
// wrong delete or edit) and one email to the office (recovers a database reset,
// which has already happened once). The email is plain JSON text so it needs no
// attachment support in the mailer.
const Member = require('../models/Member');
const Volunteer = require('../models/Volunteer');
const Donor = require('../models/Donor');
const InternshipApplication = require('../models/InternshipApplication');
const Interest = require('../models/Interest');
const ContactMessage = require('../models/ContactMessage');
const RegisterSnapshot = require('../models/RegisterSnapshot');
const { sendMail, emailConfigured } = require('./mailer');

const KEEP_SNAPSHOTS = 30;
const MAX_EMAIL_CHARS = 900000;

const TABLES = [
    ['members', Member, ['passwordHash', 'profilePhotoData']],
    ['volunteers', Volunteer, []],
    ['donors', Donor, []],
    ['internships', InternshipApplication, ['resumePath', 'profilePhotoPath', 'nocPath', 'idDocumentPath']],
    ['interests', Interest, []],
    ['contacts', ContactMessage, []],
];

async function buildDump() {
    const dump = { generatedAt: new Date().toISOString(), counts: {}, tables: {} };
    for (const [name, model, exclude] of TABLES) {
        try {
            const rows = await model.findAll({ order: [['createdAt', 'DESC']], ...(exclude.length ? { attributes: { exclude } } : {}) });
            dump.tables[name] = rows.map((row) => row.toJSON());
            dump.counts[name] = rows.length;
        } catch (error) {
            console.warn(`Backup skipped ${name}:`, error.message);
            dump.tables[name] = [];
            dump.counts[name] = 0;
        }
    }
    return dump;
}

async function saveSnapshot(dump, reason) {
    const row = await RegisterSnapshot.create({ generatedAt: new Date(dump.generatedAt), counts: dump.counts, payload: dump, reason });
    const stale = await RegisterSnapshot.findAll({ order: [['generatedAt', 'DESC']], offset: KEEP_SNAPSHOTS, attributes: ['id'] });
    if (stale.length) await RegisterSnapshot.destroy({ where: { id: stale.map((s) => s.id) } });
    return row;
}

async function emailSnapshot(dump) {
    if (!emailConfigured()) return { sent: false, reason: 'email not configured' };
    const to = process.env.BACKUP_EMAIL || process.env.ADMIN_EMAIL || 'info@swastiksrijan.org';
    const text = JSON.stringify(dump);
    const counts = Object.entries(dump.counts).map(([k, v]) => `${k}: ${v}`).join(' · ');
    if (text.length > MAX_EMAIL_CHARS) {
        return { sent: false, reason: `register too large for email (${text.length} chars) — download it from /admin` };
    }
    try {
        await sendMail({
            to,
            subject: `SSF register backup — ${dump.generatedAt.slice(0, 10)}`,
            text: [
                'Automatic daily copy of the SSF register.',
                '',
                counts,
                '',
                'Keep this email. To restore, send this file to the developer, or open /admin and use "पूरा बैकअप (JSON)".',
                '',
                text,
            ].join('\n'),
        });
        return { sent: true, to };
    } catch (error) {
        return { sent: false, reason: error.message };
    }
}

async function runBackup(reason = 'automatic') {
    const dump = await buildDump();
    const snapshot = await saveSnapshot(dump, reason);
    const email = await emailSnapshot(dump);
    return { id: snapshot.id, counts: dump.counts, email };
}

/** Called on boot and on a timer: skips the run when a recent copy exists. */
async function runBackupIfDue(minHours = 20) {
    const last = await RegisterSnapshot.findOne({ order: [['generatedAt', 'DESC']] });
    const ageHours = last ? (Date.now() - new Date(last.generatedAt).getTime()) / 3600000 : Infinity;
    if (ageHours < minHours) return { skipped: true, ageHours: Math.round(ageHours) };
    return runBackup('automatic');
}

module.exports = { buildDump, runBackup, runBackupIfDue, emailSnapshot };
