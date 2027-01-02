#!/usr/bin/env node
// Claim guard. Runs before every build (npm prebuild) so a sentence that the
// organisation cannot evidence never reaches the website. It is deliberately a
// short, boring rule list: each rule is something the Foundation has actually
// had to correct at least once.
//
// To publish a sentence that trips a rule, add it verbatim to
// scripts/claims-allowlist.txt with a reason. Nothing else bypasses the check.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const SCAN = [
  'index.html',
  'src/pages',
  'src/components',
  'src/data',
  'src/ims/orgProfileData.js',
  'scripts/generate-share-pages.mjs',
];

const RULES = [
  {
    id: 'pan-india',
    re: /\bpan[-\s]?india\b/i,
    why: 'Registration covers all of India; delivery is Rewa district and Delhi-NCR. Say which one you mean.',
  },
  {
    id: 'superlative',
    re: /\b(best|biggest|largest|leading|number\s+one|no\.?\s*1|top)\s+(ngo|foundation|trust|society|charity|organisation|social\s+organisation)\b/i,
    why: 'Unverifiable superlative. Describe the work instead of ranking it.',
  },
  {
    id: 'award',
    re: /\b(award[-\s]?winning|awarded|accredited|iso[-\s]?certified|certified\s+by)\b/i,
    why: 'The Foundation holds no award or accreditation record. Only cite an award with its issuer, year and document.',
  },
  {
    id: 'guarantee',
    re: /\b(guaranteed|100\s?%)\b/i,
    why: 'No outcome can be guaranteed. State the commitment, not a certainty.',
  },
  {
    id: 'beneficiary-count',
    re: /\b\d{1,3}(,\d{3})+\+?\s*(children|women|people|persons|families|students|beneficiaries|lives|farmers|youth)\b/i,
    why: 'A large headcount must come from a register or report. Cite the source, or use the recorded figure.',
  },
];

const EXT = /\.(jsx?|mjs|html)$/;
const skipDirs = new Set(['node_modules', 'dist', 'dist-ssr', '.git', 'public', 'audit-reports']);

function walk(target, out = []) {
  const abs = join(root, target);
  if (!existsSync(abs)) return out;
  const st = statSync(abs);
  if (st.isFile()) {
    if (EXT.test(abs)) out.push(relative(root, abs));
    return out;
  }
  for (const name of readdirSync(abs)) {
    if (skipDirs.has(name)) continue;
    walk(join(target, name), out);
  }
  return out;
}

const allowPath = join(root, 'scripts/claims-allowlist.txt');
const allow = [];
if (existsSync(allowPath)) {
  for (const line of readFileSync(allowPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const parts = trimmed.split('::').map((x) => x.trim());
    const [path, text] = parts;
    if (path && text) allow.push({ path, text });
  }
}

const files = [...new Set(SCAN.flatMap((t) => walk(t)))];
const found = [];

for (const file of files) {
  const lines = readFileSync(join(root, file), 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (!rule.re.test(line)) continue;
      const allowed = allow.some((a) => (a.path === '*' || file.startsWith(a.path)) && line.includes(a.text));
      if (allowed) continue;
      const m = line.match(rule.re);
      found.push({ file, line: i + 1, rule, text: m[0] });
    }
  });
}

if (found.length) {
  console.error(`\nClaim guard: ${found.length} sentence(s) need a source or a rewrite\n`);
  for (const f of found) {
    console.error(`  ${f.file}:${f.line}  [${f.rule.id}]  "${f.text}"`);
    console.error(`     ${f.rule.why}`);
  }
  console.error('\nFix the sentence, or allow it in scripts/claims-allowlist.txt as:');
  console.error('   <path> :: <exact text on that line> :: <who recorded it and where>');
  console.error('');
  process.exit(1);
}

console.log(`Claim guard: ${files.length} files clean.`);
