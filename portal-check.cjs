const puppeteer = require('puppeteer-core');
const fs = require('fs');
const session = JSON.parse(fs.readFileSync('/tmp/session.json', 'utf8'));
const stored = { ...session.user, token: session.token };

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1400, height: 1100 },
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('https://swastiksrijan.org/UserPortal', { waitUntil: 'domcontentloaded' });
  await page.evaluate((s) => sessionStorage.setItem('ssf_user_session', JSON.stringify(s)), stored);
  await page.goto('https://swastiksrijan.org/UserPortal', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 6000));

  const report = await page.evaluate(() => {
    const text = document.body.innerText;
    return {
      boardTitle: /Everything you have with SSF/.test(text),
      cards: ['Internship', 'Donations', 'Membership', 'Volunteering', 'CSR & partnership'].filter((t) => text.includes(t)),
      openInternship: /Open internship page/.test(text),
      joinCall: /Join the call|Video call scheduled/.test(text),
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
  console.log(JSON.stringify(report, null, 2));
  await page.screenshot({ path: '/tmp/portal-board.png' });
  console.log('errors:', errors.length ? errors.slice(0, 4) : 'none');
  await browser.close();
})();
