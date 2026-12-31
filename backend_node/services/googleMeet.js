// A real Google Meet link, when the Foundation's Google account is connected.
//
// Google only creates Meet rooms through its own API: the office authorises the
// account once, and the refresh token that comes back lets the server book a
// calendar event with a Meet conference on it. Without those three settings the
// caller falls back to a Jitsi room, so nothing breaks when the account is not
// connected.
const crypto = require('crypto');

const OAUTH_URL = () => process.env.GOOGLE_OAUTH_URL || 'https://oauth2.googleapis.com/token';
const CALENDAR_URL = () => process.env.GOOGLE_CALENDAR_URL || 'https://www.googleapis.com/calendar/v3';

const meetConfigured = () => Boolean(
    String(process.env.GOOGLE_CLIENT_ID || '').trim()
    && String(process.env.GOOGLE_CLIENT_SECRET || '').trim()
    && String(process.env.GOOGLE_REFRESH_TOKEN || '').trim()
);

let cachedToken = null;

async function accessToken() {
    if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
    const body = new URLSearchParams({
        client_id: String(process.env.GOOGLE_CLIENT_ID || '').trim(),
        client_secret: String(process.env.GOOGLE_CLIENT_SECRET || '').trim(),
        refresh_token: String(process.env.GOOGLE_REFRESH_TOKEN || '').trim(),
        grant_type: 'refresh_token',
    });
    const response = await fetch(OAUTH_URL(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
        throw new Error(`Google token refused: ${data.error_description || data.error || response.status}`);
    }
    cachedToken = { value: data.access_token, expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000 };
    return cachedToken.value;
}

const isMeetLink = (value) => /^https:\/\/meet\.google\.com\/[A-Za-z0-9-]+/i.test(String(value || ''));

/**
 * Books a 30-minute calendar event with a Meet conference and returns its link.
 * Throws when Google refuses, so the caller can fall back to a Jitsi room.
 */
async function createMeetLink({ summary, description = '', startAt = new Date(), minutes = 30 } = {}) {
    if (!meetConfigured()) return null;
    const token = await accessToken();
    const start = startAt instanceof Date && !Number.isNaN(startAt.getTime()) ? startAt : new Date();
    const end = new Date(start.getTime() + minutes * 60_000);
    const calendar = encodeURIComponent(String(process.env.GOOGLE_CALENDAR_ID || 'primary').trim());
    const url = `${CALENDAR_URL()}/calendars/${calendar}/events?conferenceDataVersion=1&sendUpdates=none`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            summary: String(summary || 'SSF online meeting').slice(0, 200),
            description: String(description || '').slice(0, 2000),
            start: { dateTime: start.toISOString(), timeZone: 'Asia/Kolkata' },
            end: { dateTime: end.toISOString(), timeZone: 'Asia/Kolkata' },
            conferenceData: {
                createRequest: {
                    requestId: crypto.randomUUID(),
                    conferenceSolutionKey: { type: 'hangoutsMeet' },
                },
            },
        }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Google Meet refused: ${data.error?.message || response.status}`);
    const link = data.hangoutLink
        || (data.conferenceData?.entryPoints || []).find((point) => point.entryPointType === 'video')?.uri
        || '';
    if (!isMeetLink(link)) throw new Error('Google did not return a Meet link for the event.');
    return { link, eventId: data.id || null, htmlLink: data.htmlLink || null };
}

module.exports = { meetConfigured, createMeetLink, isMeetLink };
