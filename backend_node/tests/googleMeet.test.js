// Integration test: a Google Meet room is booked through Google's own API.
// A local server stands in for Google (token endpoint + Calendar endpoint), so
// the real request the service builds is what gets checked — nothing is stubbed
// inside the service itself.
//
//   node backend_node/tests/googleMeet.test.js
const http = require('http');
const assert = require('assert');

let passed = 0; let failed = 0;
const ok = (label, condition, detail = '') => {
    try {
        assert.ok(condition, detail || label);
        passed += 1;
        console.log(`  ✓ ${label}`);
    } catch (error) {
        failed += 1;
        console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`);
    }
};

const requests = [];
const state = { tokenError: false, calendarError: false };

const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
        requests.push({ url: req.url, method: req.method, headers: req.headers, body });
        res.setHeader('Content-Type', 'application/json');
        if (req.url.startsWith('/token')) {
            if (state.tokenError) return res.end(JSON.stringify({ error: 'invalid_grant', error_description: 'Bad refresh token' }));
            return res.end(JSON.stringify({ access_token: 'test-access-token', expires_in: 3600 }));
        }
        if (req.url.startsWith('/calendar/v3/calendars/')) {
            if (state.calendarError) {
                res.statusCode = 403;
                return res.end(JSON.stringify({ error: { message: 'Calendar API has not been used in project' } }));
            }
            return res.end(JSON.stringify({
                id: 'event-123',
                htmlLink: 'https://www.google.com/calendar/event?eid=abc',
                hangoutLink: 'https://meet.google.com/abc-defg-hij',
                conferenceData: { entryPoints: [{ entryPointType: 'video', uri: 'https://meet.google.com/abc-defg-hij' }] },
            }));
        }
        res.statusCode = 404;
        res.end('{}');
    });
});

const main = async () => {
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    process.env.GOOGLE_OAUTH_URL = `${base}/token`;
    process.env.GOOGLE_CALENDAR_URL = `${base}/calendar/v3`;
    const { meetConfigured, createMeetLink, isMeetLink } = require('../services/googleMeet');

    console.log('\nThe Google account is not connected yet:');
    ok('no credentials means no Meet, so the caller keeps Jitsi', meetConfigured() === false);
    ok('and no request is made', (await createMeetLink({ summary: 'x' })) === null);

    process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'test-secret';
    process.env.GOOGLE_REFRESH_TOKEN = 'test-refresh';
    console.log('\nThe office has connected its Google account:');
    ok('the connection is recognised', meetConfigured() === true);

    const when = new Date('2027-01-05T10:30:00.000Z');
    const meet = await createMeetLink({ summary: 'SSF internship interview — Ramesh Pandey', startAt: when });
    ok('a Meet link comes back', meet?.link === 'https://meet.google.com/abc-defg-hij', JSON.stringify(meet));
    ok('only Meet links are accepted as Meet links', isMeetLink(meet.link) && !isMeetLink('https://meet.jit.si/x'));

    const tokenCall = requests.find((r) => r.url.startsWith('/token'));
    ok('the refresh token is exchanged with the client secret', /grant_type=refresh_token/.test(tokenCall.body) && /client_secret=test-secret/.test(tokenCall.body));

    const bookCall = requests.find((r) => r.url.includes('/calendar/v3/'));
    const payload = JSON.parse(bookCall.body);
    ok('the event asks Google for a Meet conference', payload.conferenceData?.createRequest?.conferenceSolutionKey?.type === 'hangoutsMeet');
    ok('the event carries a unique request id', /^[0-9a-f-]{36}$/.test(payload.conferenceData.createRequest.requestId));
    ok('the meeting starts when the office said', payload.start.dateTime === when.toISOString() && payload.start.timeZone === 'Asia/Kolkata');
    ok('the meeting lasts half an hour', new Date(payload.end.dateTime) - new Date(payload.start.dateTime) === 30 * 60_000);
    ok('the office is not spammed with calendar invites', /sendUpdates=none/.test(bookCall.url) && /conferenceDataVersion=1/.test(bookCall.url));
    ok('the request is authorised with the access token', bookCall.headers.authorization === 'Bearer test-access-token');

    const before = requests.filter((r) => r.url.startsWith('/token')).length;
    await createMeetLink({ summary: 'second call', startAt: when });
    ok('the access token is reused instead of fetched again', requests.filter((r) => r.url.startsWith('/token')).length === before);

    console.log('\nGoogle refuses:');
    state.calendarError = true;
    let threw = '';
    try { await createMeetLink({ summary: 'fail', startAt: when }); } catch (error) { threw = error.message; }
    ok('the failure is raised so the caller can fall back', /Google Meet refused/.test(threw), threw);
    state.calendarError = false;

    server.close();
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
};

main().catch((error) => { console.error(error); server.close(); process.exit(1); });
