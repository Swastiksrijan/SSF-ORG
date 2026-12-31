// The internship pipeline: the office verifies, sends a written offer, the intern
// acknowledges it on their own page, work is assigned, the ID card is issued for a
// fixed period, work is reported daily, and only then is the certificate issued.
// Every step leaves a date on the record, so the stage is never guessed.
const express = require('express');
const crypto = require('crypto');
const { fn, col } = require('sequelize');
const { sendMail, emailConfigured } = require('../services/mailer');
const { meetConfigured, createMeetLink } = require('../services/googleMeet');
const { getAdminToken } = require('../services/userAuth');
const { canonicalSiteUrl } = require('../services/siteUrl');
const { databaseUnavailableResponse } = require('../services/dbHealth');
const InternshipApplication = require('../models/InternshipApplication');
const InternshipAttendance = require('../models/InternshipAttendance');
const InternshipDailyReport = require('../models/InternshipDailyReport');

const router = express.Router();
const frontendUrl = () => canonicalSiteUrl(process.env.FRONTEND_URL);
const today = () => new Date().toISOString().slice(0, 10);
const str = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max) || null;
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
// DATEONLY comes back as a string from Postgres and as a Date from a plain driver;
// compare calendar days, never driver objects.
const ymd = (v) => (v ? (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10)) : '');
const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const requireAdminAuth = (req, res, next) => {
    const header = String(req.headers.authorization || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token || token !== getAdminToken()) return res.status(401).json({ message: 'Unauthorized admin access' });
    next();
};

const DOCUMENTS = {
    letter: { field: 'joiningLetterId', issuedAt: 'letterIssuedAt', prefix: 'SSF-ILTR', label: 'Selection letter' },
    assignment: { field: 'assignmentId', issuedAt: 'assignmentIssuedAt', prefix: 'SSF-IASG', label: 'Work assignment' },
    id: { field: 'internId', issuedAt: 'idCardIssuedAt', prefix: 'SSF-INT', label: 'Intern ID card' },
    certificate: { field: 'completionCertId', issuedAt: 'certIssuedAt', prefix: 'SSF-ICERT', label: 'Completion certificate' },
};
const STAGES = ['applied', 'verified', 'letter-sent', 'accepted', 'assigned', 'working', 'completed', 'certified'];
const STAGE_FOR = { letter: 1, assignment: 3, id: 4, certificate: 6 };

// The stage is derived from the dates already on the record instead of a second
// status column, so an old row and a new row answer the question the same way.
const stageOf = (a) => {
    if (String(a.status) === 'rejected') return 'rejected';
    if (a.completionCertId) return 'certified';
    if (a.completedAt) return 'completed';
    if (a.idCardIssuedAt) return 'working';
    if (a.assignmentId) return 'assigned';
    if (a.letterAcceptedAt) return 'accepted';
    if (a.joiningLetterId) return 'letter-sent';
    if (a.verifiedAt || String(a.status) === 'reviewed') return 'verified';
    return 'applied';
};

const portalUrl = (application) => (application.portalToken ? `${frontendUrl()}/Internship/portal?t=${application.portalToken}` : `${frontendUrl()}/Internship`);
const verifyUrl = (id) => `${frontendUrl()}/verify/${encodeURIComponent(id)}`;
const whatsappNumber = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return null;
    if (digits.length === 10) return `91${digits}`;
    return digits.length > 10 ? digits : null;
};
const whatsappUrl = (phone, text) => {
    const number = whatsappNumber(phone);
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
};

const mailShell = (title, lines, buttonLabel, buttonHref) => `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;border:1px solid #e6ecf1;border-radius:16px;overflow:hidden">
<div style="background:#002344;color:#fff;padding:22px 26px"><div style="font-size:11px;letter-spacing:2px;font-weight:800">SWASTIK SRIJAN FOUNDATION SAMITI</div><div style="font-size:22px;font-weight:900;margin-top:6px">${escapeHtml(title)}</div></div>
<div style="padding:24px 26px;color:#17324d;font-size:14px;line-height:1.7">${lines.map((line) => `<p style="margin:0 0 10px">${line}</p>`).join('')}
${buttonHref ? `<p style="margin:22px 0 6px"><a href="${buttonHref}" style="background:#176447;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:800;display:inline-block">${escapeHtml(buttonLabel)}</a></p>` : ''}
<p style="margin-top:22px;font-size:12px;color:#6b7c8c">Official message about your SSF internship record. Keep this email — the link opens your own page where every document issued to you is listed.</p>
</div></div>`;

const sendDocumentMail = async (application, kind) => {
    if (!emailConfigured()) return { sent: false, reason: 'Email is not configured on the server.' };
    const spec = DOCUMENTS[kind];
    const number = application[spec.field];
    const link = portalUrl(application);
    const lines = [
        `नमस्ते ${escapeHtml(application.fullName)},`,
        `Your ${spec.label.toLowerCase()} has been issued by the Foundation office: <strong>${escapeHtml(number)}</strong>.`,
        `Internship: ${escapeHtml(application.internshipType || '')} · Duration: ${escapeHtml(application.duration || '')}${application.supervisor ? ` · Supervisor: ${escapeHtml(application.supervisor)}` : ''}.`,
        kind === 'id' && application.validFrom && application.validTill
            ? `The card is valid from <strong>${escapeHtml(application.validFrom)}</strong> to <strong>${escapeHtml(application.validTill)}</strong> and lapses automatically on the closing date.`
            : '',
        'Open, print or save it as a PDF from your own page.',
        `Verify link for any third party: ${escapeHtml(verifyUrl(number))}`,
    ].filter(Boolean);
    await sendMail({
        from: '"SSF Internship"',
        to: application.email,
        subject: `${spec.label} — ${number} | Swastik Srijan Foundation`,
        text: `${spec.label} issued: ${number}\nOpen your page: ${link}\nVerify: ${verifyUrl(number)}`,
        html: mailShell(`${spec.label} issued — ${number}`, lines, 'Open my documents', link),
    });
    return { sent: true };
};

// The serial is reserved once, at verification, so the letter and the later ID
// card carry the same four digits.
const ensureSerial = async (application) => {
    if (application.serialNo) return application.serialNo;
    const row = await InternshipApplication.findOne({ attributes: [[fn('MAX', col('serialNo')), 'max']], raw: true });
    const next = String((Number(row?.max) || 0) + 1).padStart(4, '0');
    await application.update({ serialNo: next });
    return next;
};

const ensurePortalToken = async (application) => {
    if (application.portalToken) return application.portalToken;
    const token = crypto.randomBytes(24).toString('hex');
    await application.update({ portalToken: token });
    return token;
};

const code = (prefix, serial, date = new Date()) => `${prefix}-${date.getFullYear()}-${String(serial).padStart(4, '0')}`;

const summaryFor = async (application) => {
    const [attendance, reports] = await Promise.all([
        InternshipAttendance.findAll({ where: { applicationId: application.id } }),
        InternshipDailyReport.findAll({ where: { applicationId: application.id }, order: [['reportDate', 'DESC']], limit: 60 }),
    ]);
    return {
        stage: stageOf(application),
        presentDays: attendance.filter((row) => row.status === 'present').length,
        absentDays: attendance.filter((row) => row.status === 'absent').length,
        leaveDays: attendance.filter((row) => row.status === 'leave').length,
        reportsSubmitted: reports.length,
        reportsApproved: reports.filter((row) => row.status === 'approved').length,
        lastReportOn: reports[0]?.reportDate || null,
    };
};

// ---- office: verify -------------------------------------------------------
router.post('/admin/internships/:id/verify', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        if (String(application.status) === 'rejected') return res.status(409).json({ message: 'A rejected application cannot be verified.' });
        const serial = await ensureSerial(application);
        await ensurePortalToken(application);
        await application.update({
            verifiedAt: application.verifiedAt || new Date(),
            verifiedBy: str(req.body?.verifiedBy, 120) || 'SSF Office',
            status: application.status === 'pending' ? 'reviewed' : application.status,
        });
        return res.json({ status: 'success', message: `Verified. Serial ${serial} reserved.`, data: await application.reload() });
    } catch (error) {
        console.error('❌ Internship verify error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to verify this application.' });
    }
});

// ---- office: issue a document -------------------------------------------
// Issue and send are one action: a document the intern cannot see is the same as
// no document. The WhatsApp link is returned so the office can forward it too.
router.post('/admin/internships/:id/issue', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const kind = String(req.body?.document || '');
        const spec = DOCUMENTS[kind];
        if (!spec) return res.status(400).json({ message: 'Unknown document type.' });
        if (String(application.status) === 'rejected') return res.status(409).json({ message: 'A rejected application cannot receive documents.' });
        if (application[spec.field]) return res.status(409).json({ message: `${spec.label} is already issued (${application[spec.field]}).` });

        const stage = STAGES.indexOf(stageOf(application));
        // An older record can already be past a step, so any later stage passes;
        // the office may also force a step with a reason.
        if (stage < STAGE_FOR[kind] && !req.body?.force) {
            return res.status(409).json({ message: `${spec.label} needs the record at '${STAGES[STAGE_FOR[kind]]}' first (it is at '${STAGES[stage] || 'rejected'}').` });
        }

        const serial = await ensureSerial(application);
        const now = new Date();
        const updates = { [spec.field]: code(spec.prefix, serial, now), [spec.issuedAt]: now };
        if (kind === 'letter') { updates.status = 'selected'; updates.selectedAt = application.selectedAt || now; }
        if (req.body?.supervisor !== undefined && kind !== 'certificate') updates.supervisor = str(req.body.supervisor, 120);
        if (kind === 'id') {
            const from = isDate(req.body?.validFrom) ? req.body.validFrom : (isDate(application.startDate) ? application.startDate : today());
            const till = isDate(req.body?.validTill) ? req.body.validTill : null;
            if (!till) return res.status(400).json({ message: 'Enter the date the ID card stops being valid.' });
            if (ymd(till) < ymd(from)) return res.status(400).json({ message: 'The closing date cannot be before the starting date.' });
            updates.validFrom = from;
            updates.validTill = till;
            updates.workStartedAt = application.workStartedAt || now;
            updates.status = 'selected';
        }
        if (kind === 'certificate') {
            if (!application.evaluationRating) return res.status(409).json({ message: 'Record the closing assessment before the certificate.' });
            updates.status = 'completed';
            updates.completedAt = application.completedAt || now;
        }
        await application.update(updates);
        const updated = await application.reload();

        let email = { sent: false, reason: 'not requested' };
        if (req.body?.sendEmail !== false) {
            try { email = await sendDocumentMail(updated, kind); } catch (error) { email = { sent: false, reason: error.message }; }
        }
        const text = `${spec.label}: ${updated[spec.field]}\n${updated.fullName} · ${updated.internshipType || ''}\nOpen your page: ${portalUrl(updated)}`;
        return res.json({ status: 'success', message: `${spec.label} issued${email.sent ? ' and emailed' : ''}.`, data: updated, email, whatsappUrl: whatsappUrl(updated.phone, text) });
    } catch (error) {
        console.error('❌ Internship document issue error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to issue the document.' });
    }
});

// ---- office: send the page link or a message on any channel --------------
router.post('/admin/internships/:id/notify', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        await ensurePortalToken(application);
        const reloaded = await application.reload();
        const channel = String(req.body?.channel || 'email');
        const subject = str(req.body?.subject, 160) || 'Your SSF internship page';
        const message = str(req.body?.message, 1200) || `नमस्ते ${reloaded.fullName}, your SSF internship record ${reloaded.applicationNo || ''} is here. Open the link to see documents, the selection letter and the work record.`;
        const link = portalUrl(reloaded);
        if (channel === 'email') {
            if (!emailConfigured()) return res.status(503).json({ message: 'Email is not configured on the server.' });
            await sendMail({ from: '"SSF Internship"', to: reloaded.email, subject, text: `${message}\n\n${link}`, html: mailShell(subject, [escapeHtml(message).replace(/\n/g, '<br>')], 'Open my internship page', link) });
            return res.json({ status: 'success', message: 'Email sent.', data: reloaded });
        }
        return res.json({ status: 'success', message: 'WhatsApp link ready.', data: reloaded, whatsappUrl: whatsappUrl(reloaded.phone, `${message}\n${link}`) });
    } catch (error) {
        console.error('❌ Internship notify error:', error);
        return res.status(500).json({ message: 'Unable to send the message.' });
    }
});

// ---- office: online meeting ---------------------------------------------
// The room is created on the free public Jitsi service, so no calendar account
// or API key is needed; a Google Meet link can still be pasted instead.
// The video call is where the office actually meets the applicant, so its outcome
// is recorded once and shown to the applicant on their own page.
router.post('/admin/internships/:id/feedback', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        if (!application.verifiedAt && !application.meetingLink) return res.status(409).json({ message: 'Record the verification or the meeting first, then save what came out of it.' });
        const outcome = ['selected', 'on-hold', 'not-selected', 'reschedule'].includes(String(req.body?.outcome)) ? String(req.body.outcome) : 'selected';
        const rating = req.body?.rating != null && req.body.rating !== '' ? Math.max(1, Math.min(5, Number(req.body.rating))) : null;
        await application.update({
            meetingOutcome: outcome,
            meetingFeedbackRating: Number.isFinite(rating) ? rating : null,
            meetingFeedbackNote: str(req.body?.note, 1200),
            meetingFeedbackBy: str(req.body?.by, 120) || 'SSF Office',
            meetingFeedbackAt: new Date(),
        });
        const text = `SSF internship — meeting note\n${application.applicationNo || ''} · ${application.fullName}\nOutcome: ${outcome}${str(req.body?.note, 1200) ? `\n${str(req.body?.note, 1200)}` : ''}`;
        let email = { sent: false, reason: 'not requested' };
        if (req.body?.sendEmail !== false && emailConfigured()) {
            try {
                await sendMail({
                    from: '"SSF Internship"',
                    to: application.email,
                    subject: `Meeting note — ${application.applicationNo || 'SSF Internship'}`,
                    text,
                    html: mailShell('Meeting note', [`नमस्ते ${escapeHtml(application.fullName)},`, `Your online meeting with the Foundation is complete.`, `Outcome: <strong>${escapeHtml(outcome)}</strong>`, str(req.body?.note, 1200) ? escapeHtml(str(req.body?.note, 1200)) : '', 'You can see this on your own page at any time.'], 'Open my page', portalUrl(application)),
                });
                email = { sent: true };
            } catch (error) { email = { sent: false, reason: error.message }; }
        }
        return res.json({ status: 'success', message: 'Meeting feedback saved.', data: await application.reload(), email, whatsappUrl: whatsappUrl(application.phone, text) });
    } catch (error) {
        console.error('❌ Internship feedback error:', error);
        return res.status(500).json({ message: 'Unable to save the meeting feedback.' });
    }
});

router.post('/admin/internships/:id/meeting', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const supplied = String(req.body?.link || '').trim();
        const slug = String(application.applicationNo || application.id).replace(/[^A-Za-z0-9]/g, '');
        const when = str(req.body?.when, 120);
        const whenAt = when && !Number.isNaN(Date.parse(when)) ? new Date(when) : new Date();
        let link = /^https?:\/\//i.test(supplied) ? supplied.slice(0, 255) : '';
        if (!link && meetConfigured()) {
            try {
                const meet = await createMeetLink({
                    summary: `SSF internship interview — ${application.fullName}${application.applicationNo ? ` (${application.applicationNo})` : ''}`,
                    description: `Internship interview with ${application.fullName} · ${application.email || ''} · ${application.phone || ''}`,
                    startAt: whenAt,
                });
                if (meet?.link) link = meet.link;
            } catch (error) {
                console.error('⚠️ Google Meet link failed, using Jitsi:', error.message);
            }
        }
        if (!link) link = `https://meet.jit.si/SSF-Interview-${slug}-${crypto.randomBytes(3).toString('hex')}`;
        await application.update({ meetingLink: link, meetingAt: whenAt });
        const text = `SSF internship meeting${when ? ` — ${when}` : ''}\n${application.fullName}\nJoin: ${link}`;
        let email = { sent: false, reason: 'not requested' };
        if (req.body?.sendEmail !== false && emailConfigured()) {
            try {
                await sendMail({
                    from: '"SSF Internship"',
                    to: application.email,
                    subject: `Interview / online meeting — ${application.applicationNo || 'SSF Internship'}`,
                    text,
                    html: mailShell('Online meeting', [`नमस्ते ${escapeHtml(application.fullName)},`, `Your online meeting with the Foundation is arranged${when ? ` for <strong>${escapeHtml(when)}</strong>` : ''}.`, 'Join at the given time with your identity document ready.'], 'Join the meeting', link),
                });
                email = { sent: true };
            } catch (error) { email = { sent: false, reason: error.message }; }
        }
        return res.json({ status: 'success', message: 'Meeting link ready.', data: await application.reload(), meetingLink: link, email, whatsappUrl: whatsappUrl(application.phone, text) });
    } catch (error) {
        console.error('❌ Internship meeting error:', error);
        return res.status(500).json({ message: 'Unable to create the meeting link.' });
    }
});

// ---- office: closing assessment -----------------------------------------
router.post('/admin/internships/:id/assess', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const rating = Number(req.body?.rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
        await application.update({
            evaluationRating: rating,
            evaluationNote: str(req.body?.note, 1200),
            completedAt: application.completedAt || new Date(),
            status: application.status === 'rejected' ? application.status : 'completed',
        });
        return res.json({ status: 'success', message: 'Closing assessment recorded.', data: await application.reload() });
    } catch (error) {
        console.error('❌ Internship assess error:', error);
        return res.status(500).json({ message: 'Unable to record the assessment.' });
    }
});

// ---- office: close a record ---------------------------------------------
// The last column of the board. A record that will not be issued anything more is
// closed with a reason: it leaves the working board, keeps its number, and stays
// in the register. A certificate already issued is proof of work done, so such a
// record is never closed.
router.post('/admin/internships/:id/close', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const note = str(req.body?.note, 600);
        if (!note) return res.status(400).json({ message: 'Write the reason for closing this record.' });
        if (application.completionCertId) return res.status(409).json({ message: 'A completion certificate is already issued, so this record stays open in the register.' });
        if (String(application.status) === 'rejected') return res.status(409).json({ message: 'This record is already closed.' });
        await application.update({ status: 'rejected', decisionNote: note, closedAt: new Date() });
        return res.json({ status: 'success', message: 'Record closed.', data: await application.reload() });
    } catch (error) {
        console.error('❌ Internship close error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to close this record.' });
    }
});

router.post('/admin/internships/:id/reopen', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        if (String(application.status) !== 'rejected') return res.status(409).json({ message: 'Only a closed record can be reopened.' });
        await application.update({
            status: application.verifiedAt ? 'reviewed' : 'pending',
            decisionNote: null,
            closedAt: null,
        });
        return res.json({ status: 'success', message: 'Record reopened.', data: await application.reload() });
    } catch (error) {
        console.error('❌ Internship reopen error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to reopen this record.' });
    }
});

// Deleting is limited to closed records, so a live application in the register
// can never disappear by a mis-click. Test entries can be closed and removed.
router.delete('/admin/internships/:id', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        if (String(application.status) !== 'rejected') {
            return res.status(409).json({ message: 'Close the record before deleting it.' });
        }
        await InternshipAttendance.destroy({ where: { applicationId: application.id } });
        await InternshipDailyReport.destroy({ where: { applicationId: application.id } });
        await application.destroy();
        return res.json({ status: 'success', message: 'Record deleted.' });
    } catch (error) {
        console.error('❌ Internship delete error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to delete this record.' });
    }
});

// ---- office: attendance and reports -------------------------------------
router.post('/admin/internships/:id/attendance', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const workDate = isDate(req.body?.workDate) ? req.body.workDate : today();
        const status = ['present', 'absent', 'leave', 'holiday'].includes(String(req.body?.status)) ? String(req.body.status) : 'present';
        const row = await InternshipAttendance.findOne({ where: { applicationId: application.id, workDate } });
        if (!row) return res.status(201).json({ status: 'success', data: await InternshipAttendance.create({ applicationId: application.id, workDate, status, hours: req.body?.hours != null ? Number(req.body.hours) : null, note: str(req.body?.note, 300), markedBy: 'office', markedByName: str(req.body?.markedByName, 120) || 'SSF Office' }) });
        await row.update({ status, hours: req.body?.hours != null ? Number(req.body.hours) : row.hours, note: str(req.body?.note, 300), markedBy: 'office', markedByName: str(req.body?.markedByName, 120) || 'SSF Office' });
        return res.json({ status: 'success', data: row });
    } catch (error) {
        console.error('❌ Internship attendance error:', error);
        return res.status(500).json({ message: 'Unable to record attendance.' });
    }
});

router.get('/admin/internships/:id/work', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const [attendance, reports] = await Promise.all([
            InternshipAttendance.findAll({ where: { applicationId: application.id }, order: [['workDate', 'DESC']], limit: 180 }),
            InternshipDailyReport.findAll({ where: { applicationId: application.id }, order: [['reportDate', 'DESC']], limit: 180 }),
        ]);
        return res.json({ status: 'success', data: { attendance, reports, summary: await summaryFor(application) } });
    } catch (error) {
        console.error('❌ Internship work log error:', error);
        return res.status(500).json({ message: 'Unable to load the work record.' });
    }
});

router.post('/admin/internships/:id/reports/:reportId', requireAdminAuth, async (req, res) => {
    try {
        const report = await InternshipDailyReport.findOne({ where: { id: req.params.reportId, applicationId: req.params.id } });
        if (!report) return res.status(404).json({ message: 'Report not found.' });
        const status = ['approved', 'returned'].includes(String(req.body?.status)) ? String(req.body.status) : 'approved';
        await report.update({ status, reviewNote: str(req.body?.note, 600), reviewedAt: new Date(), reviewedBy: str(req.body?.reviewedBy, 120) || 'SSF Office' });
        return res.json({ status: 'success', data: report });
    } catch (error) {
        console.error('❌ Internship report review error:', error);
        return res.status(500).json({ message: 'Unable to review the report.' });
    }
});

// ---- the intern's own page ----------------------------------------------
const byToken = async (token) => {
    const clean = String(token || '').trim();
    if (!/^[a-f0-9]{32,64}$/i.test(clean)) return null;
    return InternshipApplication.findOne({ where: { portalToken: clean } });
};

const publicShape = (application, summary, attendance, reports) => ({
    applicationNo: application.applicationNo,
    name: application.fullName,
    programme: application.programmeType,
    department: application.internshipType,
    mode: application.mode,
    duration: application.duration,
    startDate: application.startDate,
    supervisor: application.supervisor,
    stage: summary.stage,
    serialNo: application.serialNo,
    meetingLink: application.meetingLink,
    meetingAt: application.meetingAt,
    meetingFeedback: application.meetingFeedbackAt ? {
        outcome: application.meetingOutcome,
        rating: application.meetingFeedbackRating,
        note: application.meetingFeedbackNote,
        by: application.meetingFeedbackBy,
        at: application.meetingFeedbackAt,
    } : null,
    documents: {
        letter: application.joiningLetterId ? { number: application.joiningLetterId, issuedAt: application.letterIssuedAt, acceptedAt: application.letterAcceptedAt, acceptedName: application.letterAcceptedName, declinedAt: application.letterDeclinedAt } : null,
        assignment: application.assignmentId ? { number: application.assignmentId, issuedAt: application.assignmentIssuedAt } : null,
        id: application.internId ? { number: application.internId, issuedAt: application.idCardIssuedAt, validFrom: application.validFrom, validTill: application.validTill, expired: Boolean(application.validTill && ymd(application.validTill) < today()) } : null,
        certificate: application.completionCertId ? { number: application.completionCertId, issuedAt: application.certIssuedAt } : null,
    },
    summary,
    attendance,
    reports,
});

router.get('/internship/portal', async (req, res) => {
    try {
        const application = await byToken(req.query.t);
        if (!application) return res.status(404).json({ message: 'This link is not valid. Ask the office to send it again.' });
        const [attendance, reports] = await Promise.all([
            InternshipAttendance.findAll({ where: { applicationId: application.id }, order: [['workDate', 'DESC']], limit: 60 }),
            InternshipDailyReport.findAll({ where: { applicationId: application.id }, order: [['reportDate', 'DESC']], limit: 60 }),
        ]);
        return res.json({ status: 'success', data: publicShape(application, await summaryFor(application), attendance, reports) });
    } catch (error) {
        console.error('❌ Intern portal load error:', error);
        return res.status(500).json({ message: 'Unable to open this page right now.' });
    }
});

// Accepting the offer is the intern's own typed name — the same electronic
// signature the printed form uses — kept with the time it was given.
router.post('/internship/portal/letter', async (req, res) => {
    try {
        const application = await byToken(req.body?.t);
        if (!application) return res.status(404).json({ message: 'This link is not valid.' });
        if (!application.joiningLetterId) return res.status(409).json({ message: 'No selection letter has been issued yet.' });
        if (application.letterAcceptedAt) return res.status(409).json({ message: 'This offer is already accepted.' });
        if (String(req.body?.decision || 'accept') === 'decline') {
            await application.update({ letterDeclinedAt: new Date(), declineReason: str(req.body?.reason, 600) });
            return res.json({ status: 'success', message: 'Recorded. The office will contact you.' });
        }
        const name = str(req.body?.signedName, 120);
        if (!name || name.length < 3) return res.status(400).json({ message: 'Type your full name to accept.' });
        if (!/true|on|yes/i.test(String(req.body?.consent))) return res.status(400).json({ message: 'Tick the box to confirm the terms.' });
        await application.update({ letterAcceptedAt: new Date(), letterAcceptedName: name, letterDeclinedAt: null, declineReason: null });
        return res.json({ status: 'success', message: 'Accepted. The office will assign your work now.' });
    } catch (error) {
        console.error('❌ Internship letter acknowledgement error:', error);
        return res.status(500).json({ message: 'Unable to record your response.' });
    }
});

router.post('/internship/portal/attendance', async (req, res) => {
    try {
        const application = await byToken(req.body?.t);
        if (!application) return res.status(404).json({ message: 'This link is not valid.' });
        if (!application.idCardIssuedAt) return res.status(409).json({ message: 'Attendance starts after the intern ID card is issued.' });
        const workDate = isDate(req.body?.workDate) ? req.body.workDate : today();
        if (ymd(workDate) > today()) return res.status(400).json({ message: 'You cannot mark a future date.' });
        if (application.validTill && ymd(workDate) > ymd(application.validTill)) return res.status(400).json({ message: 'This date is outside your internship period.' });
        const status = ['present', 'leave', 'holiday'].includes(String(req.body?.status)) ? String(req.body.status) : 'present';
        const row = await InternshipAttendance.findOne({ where: { applicationId: application.id, workDate } });
        if (row && row.markedBy === 'office') return res.status(409).json({ message: 'The office has already marked this day. Ask the office to correct it.' });
        if (!row) return res.status(201).json({ status: 'success', message: 'Attendance marked.', data: await InternshipAttendance.create({ applicationId: application.id, workDate, status, hours: req.body?.hours != null ? Number(req.body.hours) : null, note: str(req.body?.note, 300), markedBy: 'intern', markedByName: application.fullName }) });
        await row.update({ status, hours: req.body?.hours != null ? Number(req.body.hours) : row.hours, note: str(req.body?.note, 300), markedBy: 'intern', markedByName: application.fullName });
        return res.json({ status: 'success', message: 'Attendance marked.', data: row });
    } catch (error) {
        console.error('❌ Intern attendance error:', error);
        return res.status(500).json({ message: 'Unable to mark attendance.' });
    }
});

router.post('/internship/portal/report', async (req, res) => {
    try {
        const application = await byToken(req.body?.t);
        if (!application) return res.status(404).json({ message: 'This link is not valid.' });
        if (!application.idCardIssuedAt) return res.status(409).json({ message: 'Daily reports start after the intern ID card is issued.' });
        const workDone = str(req.body?.workDone, 4000);
        if (!workDone || workDone.length < 10) return res.status(400).json({ message: 'Write what you did today (at least 10 characters).' });
        const report = await InternshipDailyReport.create({
            applicationId: application.id,
            reportDate: isDate(req.body?.reportDate) ? req.body.reportDate : today(),
            title: str(req.body?.title, 200),
            workDone,
            hours: req.body?.hours != null ? Number(req.body.hours) : null,
        });
        return res.json({ status: 'success', message: 'Report submitted for review.', data: report });
    } catch (error) {
        console.error('❌ Internship report submit error:', error);
        return res.status(500).json({ message: 'Unable to submit the report.' });
    }
});

module.exports = { router, stageOf, DOCUMENTS };
