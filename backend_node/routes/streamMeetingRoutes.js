// Video meetings for the public streams (volunteer, member, donor, CSR/partner).
//
// The office books one call per person — an interview, a joining call or a
// follow-up — and the link has to survive in the person's own register, not in
// somebody's inbox. A free Jitsi room is created when no link is supplied, and a
// Google Meet link can be pasted instead, so the same action works whether the
// office has a Workspace account or not. The stamp on the record is the meeting
// register: who, which stream, when, and where the call happens.
const express = require('express');
const crypto = require('crypto');
const { getAdminToken } = require('../services/userAuth');
const { sendMail, emailConfigured } = require('../services/mailer');
const { meetConfigured, createMeetLink } = require('../services/googleMeet');
const Volunteer = require('../models/Volunteer');
const Member = require('../models/Member');
const Donor = require('../models/Donor');
const Interest = require('../models/Interest');

const router = express.Router();

const STREAMS = {
    volunteer: { model: Volunteer, label: 'Volunteer', prefix: 'SSF-VOL' },
    member: { model: Member, label: 'Member', prefix: 'SSF-MEM' },
    donor: { model: Donor, label: 'Donor', prefix: 'SSF-DON' },
    interest: { model: Interest, label: 'CSR / Partnership', prefix: 'SSF-CSR' },
};

const requireAdminAuth = (req, res, next) => {
    const header = String(req.headers.authorization || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token || token !== getAdminToken()) return res.status(401).json({ message: 'Unauthorized admin access' });
    next();
};

const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (value, max = 18) => String(value || '')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .toUpperCase() || 'CALL';

const whatsappUrl = (phone, text) => {
    const digits = String(phone || '').replace(/\D/g, '');
    const number = digits.length === 10 ? `91${digits}` : digits.length > 10 ? digits : '';
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
};

const spec_title = (stream) => (stream === 'interest' ? 'CSR / partnership' : stream);

const jitsiLinkFor = (stream, record) => {
    const name = slug(record.fullName);
    return `https://meet.jit.si/${STREAMS[stream].prefix}-${name}-${crypto.randomBytes(3).toString('hex')}`;
};

const meetingLinkFor = async (stream, record, supplied, when) => {
    const given = String(supplied || '').trim();
    if (given) return /^https?:\/\/\S+$/i.test(given) ? given.slice(0, 255) : null;
    if (meetConfigured()) {
        try {
            const meet = await createMeetLink({
                summary: `SSF ${spec_title(stream)} call — ${record.fullName}`,
                description: `${STREAMS[stream].label} · ${record.fullName} · ${record.email || ''}`,
                startAt: when || new Date(),
            });
            if (meet?.link) return meet.link;
        } catch (error) {
            console.error('⚠️ Google Meet link failed, using Jitsi:', error.message);
        }
    }
    return jitsiLinkFor(stream, record);
};


const mailBody = (title, lines, link) => `<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:auto;border:1px solid #e6ecf1;border-radius:16px;overflow:hidden">
<div style="background:#002344;color:#fff;padding:22px 26px"><div style="font-size:11px;letter-spacing:2px;font-weight:800">SWASTIK SRIJAN FOUNDATION SAMITI</div><div style="font-size:21px;font-weight:900;margin-top:6px">${escapeHtml(title)}</div></div>
<div style="padding:24px 26px;color:#17324d;font-size:14px;line-height:1.7">${lines.map((line) => `<p style="margin:0 0 10px">${line}</p>`).join('')}
<p style="margin:22px 0 6px"><a href="${link}" style="background:#176447;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:800;display:inline-block">Join the meeting</a></p>
<p style="margin-top:20px;font-size:12px;color:#6b7c8c">Keep this email. The link is also saved in your SSF record, so the office and you always see the same room.</p>
</div></div>`;

// Book, re-book or clear the call of one person in one stream.
router.post('/admin/registers/:stream/:id/meeting', requireAdminAuth, async (req, res) => {
    const stream = String(req.params.stream || '');
    const spec = STREAMS[stream];
    if (!spec) return res.status(400).json({ message: 'Unknown stream.' });
    try {
        const record = await spec.model.findByPk(req.params.id);
        if (!record) return res.status(404).json({ message: `${spec.label} record not found.` });
        const when = /^\d{4}-\d{2}-\d{2}/.test(String(req.body?.when || '')) ? new Date(req.body.when) : null;
        if (when && Number.isNaN(when.getTime())) return res.status(400).json({ message: 'Enter a valid meeting date and time.' });
        const link = await meetingLinkFor(stream, record, req.body?.link, when);
        if (!link) return res.status(400).json({ message: 'Paste a full link starting with https://' });
        await record.update({ meetingLink: link, meetingAt: when || new Date() });

        const whenText = when ? when.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'to be confirmed';
        let email = { sent: false, reason: 'not requested' };
        if (req.body?.sendEmail !== false && record.email) {
            try {
                const result = await sendMail({
                    from: '"SSF Office"',
                    to: record.email,
                    subject: `Video call with Swastik Srijan Foundation — ${whenText}`,
                    text: `नमस्ते ${record.fullName},\nYour ${spec.label.toLowerCase()} video call is scheduled for ${whenText}.\nJoin: ${link}\n`,
                    html: mailBody('Video call scheduled', [
                        `नमस्ते ${escapeHtml(record.fullName)},`,
                        `Your ${escapeHtml(spec.label.toLowerCase())} video call with the Foundation office is scheduled for <strong>${escapeHtml(whenText)}</strong>.`,
                        'Open the link a few minutes early and keep your identity document with you if this is a verification call.',
                    ], link),
                });
                email = result?.queued ? { sent: false, reason: 'Email queued for retry.' } : { sent: true };
            } catch (error) {
                email = { sent: false, reason: error.message };
            }
        }
        const text = `Video call: ${whenText}\n${record.fullName} · ${spec.label}\nJoin: ${link}`;
        return res.json({
            status: 'success',
            message: `Meeting link saved${email.sent ? ' and emailed' : ''}.`,
            meetingLink: link,
            meetingAt: record.meetingAt,
            email,
            whatsappUrl: whatsappUrl(record.phone, text),
        });
    } catch (error) {
        console.error('❌ Stream meeting error:', error.message);
        return res.status(500).json({ message: 'Unable to save the meeting link.' });
    }
});

router.delete('/admin/registers/:stream/:id/meeting', requireAdminAuth, async (req, res) => {
    const spec = STREAMS[String(req.params.stream || '')];
    if (!spec) return res.status(400).json({ message: 'Unknown stream.' });
    try {
        const record = await spec.model.findByPk(req.params.id);
        if (!record) return res.status(404).json({ message: `${spec.label} record not found.` });
        await record.update({ meetingLink: null, meetingAt: null });
        return res.json({ status: 'success', message: 'Meeting removed from the record.' });
    } catch (error) {
        console.error('❌ Stream meeting clear error:', error.message);
        return res.status(500).json({ message: 'Unable to clear the meeting.' });
    }
});

// The meeting register: every booked call across all streams, newest first.
router.get('/admin/registers/meetings', requireAdminAuth, async (req, res) => {
    try {
        const wanted = String(req.query.stream || '');
        const streams = wanted ? [wanted].filter((key) => STREAMS[key]) : Object.keys(STREAMS);
        const rows = [];
        for (const key of streams) {
            const spec = STREAMS[key];
            const found = await spec.model.findAll({ order: [['meetingAt', 'DESC']], limit: 200 });
            for (const record of found) {
                if (!record.meetingLink) continue;
                rows.push({
                    stream: key,
                    streamLabel: spec.label,
                    id: record.id,
                    name: record.fullName,
                    email: record.email,
                    phone: record.phone,
                    meetingLink: record.meetingLink,
                    meetingAt: record.meetingAt,
                    status: record.status,
                });
            }
        }
        rows.sort((a, b) => new Date(b.meetingAt || 0) - new Date(a.meetingAt || 0));
        return res.json({ status: 'success', data: rows });
    } catch (error) {
        console.error('❌ Meeting register error:', error.message);
        return res.status(500).json({ message: 'Unable to load the meeting register.' });
    }
});

module.exports = router;
