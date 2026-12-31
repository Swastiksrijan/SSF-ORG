const puppeteer = require('puppeteer-core');

const ROUTES = ["/", "/home", "/About", "/Vision", "/Mission", "/Objectives", "/Journey", "/Founder", "/founders-vision", "/Team", "/Our-Team", "/Organization", "/RegistrationDetails", "/MemorandumAndRules", "/Transparency", "/DevelopmentImpact", "/Impact", "/OurInitiatives", "/UpcomingProjects", "/BharatVikasModel", "/SSFNationalAcademy", "/SkillPrograms", "/SustainableDevelopment", "/SustainableLivelihood", "/SocialEnterprises", "/Media", "/Stories", "/Blog", "/Campaign", "/Campaigns", "/GetInvolved", "/Join", "/JoinUs", "/Members", "/MembershipHardcopy", "/Volunteer", "/VolunteerHardcopy", "/Internship", "/Donate", "/DonateAndSupport", "/Donate-NGO-Madhya-Pradesh", "/Donor", "/CSRPartnership", "/PartnerWithUs", "/PartnerOutreach", "/FundingPartnerships", "/AdminFundingOutreach", "/Contact", "/HelpCentre", "/AwarenessQuiz", "/LearningHub", "/LearningCertificateVerify", "/Signup", "/UserPortal", "/MemberDashboard", "/PrivacyPolicy", "/TermsAndConditions", "/RefundPolicy", "/RefundAndCancellation", "/DonationRefundPolicy", "/CookiePolicy", "/LegalPolicies", "/NGO-in-Madhya-Pradesh", "/NGO-in-Rewa", "/ComplaintGrievance", "/financial-literacy/register"];

const BASE = process.env.BASE || 'http://127.0.0.1:4189';

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote'] });
  const out = [];
  for (const route of ROUTES) {
    const row = { route };
    for (const [mode, width, height] of [['d', 1440, 900], ['m', 390, 844]]) {
      let page;
      try { page = await browser.newPage(); } catch (e) { await new Promise((s) => setTimeout(s, 1500)); page = await browser.newPage(); }
      const errs = [];
      const bad = [];
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 90)); });
      page.on('requestfailed', (q) => bad.push(q.url().split('/').pop().slice(0, 40)));
      page.on('response', (res) => { if (res.status() >= 400) bad.push(res.status() + ':' + res.url().split('/').pop().slice(0, 35)); });
      await page.setViewport({ width, height });
      try {
        await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 45000 });
      } catch (e) {
        row[mode + 'err'] = 'nav';
      }
      await new Promise((s) => setTimeout(s, 1800));
      const info = await page.evaluate(() => {
        const de = document.documentElement;
        const over = de.scrollWidth - de.clientWidth;
        const broken = [...document.images]
          .filter((i) => i.complete && i.naturalWidth === 0)
          .map((i) => (i.currentSrc || i.src).split('/').pop())
          .slice(0, 3);
        const wide = [...document.querySelectorAll('body *')]
          .filter((el) => {
            const rc = el.getBoundingClientRect();
            return rc.width > 0 && rc.right > de.clientWidth + 2 && getComputedStyle(el).position !== 'fixed';
          })
          .slice(0, 2)
          .map((el) => el.tagName + '.' + String(el.className).slice(0, 40));
        const hdr = document.querySelector('header');
        const hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
        const h1 = document.querySelector('h1');
        const h1top = h1 ? Math.round(h1.getBoundingClientRect().top) : null;
        return { over, broken, wide, h1top, hb: Math.round(hb) };
      });
      row[mode] = { ...info, errs: errs.slice(0, 2), bad: [...new Set(bad)].slice(0, 3) };
      try { await page.close(); } catch (e) {}
    }
    out.push(row);
  }
  await browser.close();
  console.log(JSON.stringify(out));
})();
