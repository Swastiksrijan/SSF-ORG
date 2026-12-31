// Connects the Foundation's Google account once, so the office can book Meet rooms.
//
//   node backend_node/scripts/google-authorize.js url
//   node backend_node/scripts/google-authorize.js token <code-from-the-browser>
//
// The client id and secret are read from GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
// and never printed. The refresh token this prints goes into the backend
// environment; it is the only piece that has to survive.
const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const REDIRECT = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:8085';

const clientId = () => String(process.env.GOOGLE_CLIENT_ID || '').trim();
const clientSecret = () => String(process.env.GOOGLE_CLIENT_SECRET || '').trim();

const requireConfig = () => {
    if (!clientId() || !clientSecret()) {
        console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first.');
        process.exit(1);
    }
};

const main = async () => {
    const command = String(process.argv[2] || 'url').toLowerCase();
    requireConfig();

    if (command === 'url') {
        const params = new URLSearchParams({
            client_id: clientId(),
            redirect_uri: REDIRECT,
            response_type: 'code',
            scope: SCOPE,
            access_type: 'offline',
            prompt: 'consent',
        });
        console.log('Open this link, choose the Foundation account and allow access:\n');
        console.log(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}\n`);
        console.log(`The browser will end on ${REDIRECT}/?code=... and show "site can't be reached".`);
        console.log('That is expected — copy the whole address bar and run:');
        console.log('  node backend_node/scripts/google-authorize.js token <code>');
        return;
    }

    if (command === 'token') {
        const raw = String(process.argv[3] || '').trim();
        if (!raw) {
            console.error('Pass the code: node backend_node/scripts/google-authorize.js token <code>');
            process.exit(1);
        }
        const code = decodeURIComponent(raw.includes('code=') ? raw.split('code=')[1].split('&')[0] : raw);
        const body = new URLSearchParams({
            code,
            client_id: clientId(),
            client_secret: clientSecret(),
            redirect_uri: REDIRECT,
            grant_type: 'authorization_code',
        });
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.refresh_token) {
            console.error('Google refused:', data.error_description || data.error || response.status);
            console.error('If it says "invalid_grant", the code was already used or older than 10 minutes — run the url step again.');
            process.exit(1);
        }
        console.log('GOOGLE_REFRESH_TOKEN is ready. Put it in the backend environment:\n');
        console.log(data.refresh_token);
        return;
    }

    console.error('Use: node backend_node/scripts/google-authorize.js url | token <code>');
    process.exit(1);
};

main().catch((error) => { console.error(error.message); process.exit(1); });
