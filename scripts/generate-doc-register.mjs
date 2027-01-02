#!/usr/bin/env node
// Builds the document room: hashes every document published under
// public/profile/documents/, then writes
//   src/ims/docRegister.generated.js  (used by the profile and the PDF)
//   public/profile/documents/register.json  (for a partner's own tooling)
// The hash is the point of the exercise: a CSR team can re-compute SHA-256 on
// the file it downloaded and compare it with the fingerprint we publish.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = join(root, 'public');

// Every document in this room is published open — no password, no login. A
// locked file cannot be checked by the partner who asked for it, so a mask is
// used instead of a lock: if a document ever shows a private individual's
// identity number, mobile, home address or bank account, the published copy
// carries a covered block and the entry says so.
const OPEN = { level: 'open', en: 'Open — as issued', hi: 'खुला — जैसा जारी' };
const MASKED = { level: 'masked', en: 'Open — masked copy', hi: 'खुला — छिपायी प्रति' };

const DOCS = [
  {
    file: 'profile/documents/legal/SSF-Society-Registration-2013.pdf',
    title: { en: 'Society Registration Certificate', hi: 'सोसाइटी पंजीकरण प्रमाणपत्र' },
    authority: { en: 'Registrar of Firms & Societies, Rewa (MP)', hi: 'फर्म एवं सोसाइटी रजिस्ट्रार, रीवा (म.प्र.)' },
    reference: '05/22/03/11448/13',
    validity: { en: 'Registered 30-12-2013 · valid', hi: 'पंजीकृत 30-12-2013 · वैध' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-Photo-Consent-Slip.pdf',
    title: { en: 'Photograph consent slip (printable)', hi: 'छायाचित्र सहमति पर्ची (मुद्रण योग्य)' },
    authority: { en: 'Swastik Srijan Foundation Samiti', hi: 'स्वास्तिक सृजन फाउंडेशन समिति' },
    reference: 'SSF/CONSENT',
    validity: { en: 'In use', hi: 'प्रचलन में' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-PAN-Verification.pdf',
    title: { en: 'PAN Verification', hi: 'पैन सत्यापन' },
    authority: { en: 'Income Tax Department', hi: 'आयकर विभाग' },
    reference: 'AAKAS7123H',
    validity: { en: 'Permanent', hi: 'स्थायी' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-12AB-Registration.pdf',
    title: { en: '12AB Registration', hi: '12AB पंजीकरण' },
    authority: { en: 'Income Tax Department', hi: 'आयकर विभाग' },
    reference: 'AAKAS7123H25BP01',
    validity: { en: 'Registered', hi: 'पंजीकृत' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-80G-Provisional-Approval.pdf',
    title: { en: '80G Provisional Approval', hi: '80G अस्थायी स्वीकृति' },
    authority: { en: 'Income Tax Department', hi: 'आयकर विभाग' },
    reference: 'AAKAS7123HF20231',
    validity: { en: 'Provisional · up to AY 2026-27', hi: 'अस्थायी · निर्धारण वर्ष 2026-27 तक' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-CSR1-MCA-Registration.pdf',
    title: { en: 'CSR-1 Registration', hi: 'सीएसआर-1 पंजीकरण' },
    authority: { en: 'Ministry of Corporate Affairs', hi: 'कॉर्पोरेट कार्य मंत्रालय' },
    reference: 'CSR00093974',
    validity: { en: 'Registered', hi: 'पंजीकृत' },
    access: OPEN,
  },
  {
    file: 'profile/documents/legal/SSF-NGO-Darpan.pdf',
    title: { en: 'NGO Darpan registration', hi: 'एनजीओ दर्पण पंजीकरण' },
    authority: { en: 'NITI Aayog', hi: 'नीति आयोग' },
    reference: 'MP/2017/0169529',
    validity: { en: 'Active', hi: 'सक्रिय' },
    access: OPEN,
  },
  {
    file: 'profile/documents/audit/SSF-Audit-Report_FY-2025-2026.pdf',
    title: { en: 'Audited statement · FY 2025-26', hi: 'लेखा-परीक्षित विवरण · वित्त वर्ष 2025-26' },
    authority: { en: 'Chartered Accountant · UDIN 26447133DYFGHU7036', hi: 'चार्टर्ड अकाउंटेंट · यूडीआईएन 26447133DYFGHU7036' },
    reference: 'FY 2025-26',
    validity: { en: 'Signed', hi: 'हस्ताक्षरित' },
    access: OPEN,
  },
  {
    file: 'profile/documents/audit/SSF-Audit-Report_FY-2024-2025.pdf',
    title: { en: 'Audited statement · FY 2024-25', hi: 'लेखा-परीक्षित विवरण · वित्त वर्ष 2024-25' },
    authority: { en: 'Chartered Accountant', hi: 'चार्टर्ड अकाउंटेंट' },
    reference: 'FY 2024-25',
    validity: { en: 'Signed', hi: 'हस्ताक्षरित' },
    access: OPEN,
  },
  {
    file: 'profile/documents/audit/SSF-Audit-Report_FY-2023-2024.pdf',
    title: { en: 'Audited statement · FY 2023-24', hi: 'लेखा-परीक्षित विवरण · वित्त वर्ष 2023-24' },
    authority: { en: 'Chartered Accountant', hi: 'चार्टर्ड अकाउंटेंट' },
    reference: 'FY 2023-24',
    validity: { en: 'Signed', hi: 'हस्ताक्षरित' },
    access: OPEN,
  },
  {
    file: 'profile/documents/audit/SSF-Audit-Report_FY-2022-2023.pdf',
    title: { en: 'Audited statement · FY 2022-23', hi: 'लेखा-परीक्षित विवरण · वित्त वर्ष 2022-23' },
    authority: { en: 'Chartered Accountant', hi: 'चार्टर्ड अकाउंटेंट' },
    reference: 'FY 2022-23',
    validity: { en: 'Signed', hi: 'हस्ताक्षरित' },
    access: OPEN,
  },
  {
    file: 'profile/documents/audit/SSF-Audit-Report_FY-2021-2022.pdf',
    title: { en: 'Audited statement · FY 2021-22', hi: 'लेखा-परीक्षित विवरण · वित्त वर्ष 2021-22' },
    authority: { en: 'Chartered Accountant', hi: 'चार्टर्ड अकाउंटेंट' },
    reference: 'FY 2021-22',
    validity: { en: 'Signed', hi: 'हस्ताक्षरित' },
    access: OPEN,
  },
];

// Annual progress reports 2013-14 → 2025-26. These used to sit on an external
// drive, which meant the link in the profile and the file a partner received
// were two different objects. They are hosted here so the year link, the
// fingerprint and the file are one and the same.
const REPORT_YEARS = [
  '2013-14', '2014-15', '2015-16', '2016-17', '2017-18', '2018-19', '2019-20',
  '2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26',
];
for (const fy of REPORT_YEARS) {
  DOCS.push({
    file: `profile/documents/reports/SSF-Annual-Report-FY-${fy}.pdf`,
    title: { en: `Annual report · FY ${fy}`, hi: `वार्षिक प्रतिवेदन · वित्त वर्ष ${fy}` },
    authority: { en: 'Swastik Srijan Foundation Samiti', hi: 'स्वास्तिक सृजन फाउंडेशन समिति' },
    reference: `FY ${fy}`,
    validity: { en: 'Published', hi: 'प्रकाशित' },
    access: OPEN,
  });
}

const rows = [];
for (const doc of DOCS) {
  const abs = join(base, doc.file);
  const bytes = readFileSync(abs);
  rows.push({
    ...doc,
    url: `/${doc.file}`,
    bytes: statSync(abs).size,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  });
}

const q = (s) => JSON.stringify(s);
const js = `// AUTO-GENERATED by scripts/generate-doc-register.mjs — do not edit by hand.
// SHA-256 is computed from the file exactly as published under public/.
export const DOC_REGISTER = [
${rows
  .map(
    (r) => `  {
    file: ${q(r.file)},
    url: ${q(r.url)},
    title: { en: ${q(r.title.en)}, hi: ${q(r.title.hi)} },
    authority: { en: ${q(r.authority.en)}, hi: ${q(r.authority.hi)} },
    reference: ${q(r.reference)},
    validity: { en: ${q(r.validity.en)}, hi: ${q(r.validity.hi)} },
    access: { level: ${q(r.access.level)}, en: ${q(r.access.en)}, hi: ${q(r.access.hi)} },
    bytes: ${r.bytes},
    sha256: ${q(r.sha256)},
  },`,
  )
  .join('\n')}
];
`;

writeFileSync(join(root, 'src/ims/docRegister.generated.js'), js);
mkdirSync(join(base, 'profile/documents'), { recursive: true });
writeFileSync(
  join(base, 'profile/documents/register.json'),
  JSON.stringify(
    {
      organisation: 'Swastik Srijan Foundation Samiti',
      registration: '05/22/03/11448/13',
      algorithm: 'sha256',
      note: 'SHA-256 of each file as published. Re-compute after download to confirm the document is unaltered.',
      accessPolicy: {
        locking: 'No file in this register is password-protected, restricted or behind a login.',
        why: 'A locked file cannot be verified by the partner who asked for it. Proof has to open.',
        masking: 'If a document shows a private individual\'s identity number, mobile number, home address or bank account, the published copy carries a covered block and the entry is marked "masked".',
        onRequest: 'Registered Rules & Regulations (Niyamavali), governing-body resolutions and bank details are sent by the Secretary on request, normally within two working days.',
        integrity: 'Every file is published exactly as issued. Compare the SHA-256 above with the file you downloaded; a mismatch means the copy has been altered.',
      },
      documents: rows.map((r) => ({
        title: r.title.en,
        authority: r.authority.en,
        reference: r.reference,
        validity: r.validity.en,
        access: r.access.en,
        url: `https://swastiksrijan.org${r.url}`,
        bytes: r.bytes,
        sha256: r.sha256,
      })),
    },
    null,
    2,
  ) + '\n',
);
console.log(`Document register: ${rows.length} files hashed.`);
