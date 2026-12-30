// Tell Bing, Yandex and the other IndexNow engines about every public URL.
//
// Google ignores IndexNow and reads sitemap.xml instead, but the engines that do
// support it pick a new page up within minutes rather than weeks. The key file
// (public/<key>.txt) must be live on the site before the ping is accepted.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const site = 'https://swastiksrijan.org';
const keyFile = fs.readdirSync(path.join(root, 'public')).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) {
  console.error('No IndexNow key file found in public/. Add public/<32-hex>.txt first.');
  process.exit(1);
}
const key = path.basename(keyFile, '.txt');

const sitemapPath = path.join(root, 'dist', 'sitemap.xml');
const urls = fs.existsSync(sitemapPath)
  ? [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'))
  : [site + '/'];
const extra = [site + '/founders-vision'];
const urlList = [...new Set([...urls, ...extra])];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'swastiksrijan.org', key, keyLocation: `${site}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URLs -> HTTP ${res.status}`);
if (!res.ok) console.log(await res.text());
process.exit(res.ok || res.status === 202 ? 0 : 1);
