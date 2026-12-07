// Mirrors the old Joomla site: all internal HTML pages + linked files (images, PDFs, docs).
// Usage: node scripts/crawl.mjs   -> writes to scrape/
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ORIGIN = 'http://www.xn--jugendfreunde-mnzgraben-qpc.at';
const OUT = 'scrape';
const SKIP = [/^\/templates\//, /^\/media\//, /component\/search/, /format=(feed|opensearch)/, /\/component\/mailto/, /print=1/, /tmpl=component/];
const FILE_EXT = /\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|webp|svg|zip|mp3|mp4|txt|odt|ods)$/i;

const queue = ['/'];
const seen = new Set(queue);
const pages = [];
const files = [];

function norm(href, base) {
  try {
    const u = new URL(href.replace(/&amp;/g, '&'), ORIGIN + base);
    if (u.origin !== ORIGIN) return null;
    u.hash = '';
    const p = u.pathname + u.search;
    if (SKIP.some(r => r.test(p))) return null;
    return p;
  } catch { return null; }
}

function outPath(p, isFile) {
  let clean = decodeURIComponent(p).replace(/[?&=]/g, '_').replace(/[<>:"|*]/g, '_');
  if (isFile) return join(OUT, 'files', clean);
  if (clean.endsWith('/')) clean += 'index';
  return join(OUT, 'pages', clean + '.html');
}

while (queue.length) {
  const p = queue.shift();
  const isFile = FILE_EXT.test(new URL(p, ORIGIN).pathname);
  let res;
  try { res = await fetch(ORIGIN + p, { redirect: 'follow' }); } catch (e) { console.error('ERR', p, e.message); continue; }
  if (!res.ok) { console.error(res.status, p); continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get('content-type') || '';
  const dest = outPath(p, isFile || !type.includes('html'));
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  if (!type.includes('html')) { files.push({ url: p, dest, type, size: buf.length }); console.log('FILE', p); continue; }
  pages.push({ url: p, dest });
  console.log('PAGE', p);
  const html = buf.toString('utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const n = norm(m[1], p);
    if (n && !seen.has(n)) { seen.add(n); queue.push(n); }
  }
  await new Promise(r => setTimeout(r, 150)); // be polite
}

await writeFile(join(OUT, 'manifest.json'), JSON.stringify({ origin: ORIGIN, crawled: new Date().toISOString(), pages, files }, null, 2));
console.log(`done: ${pages.length} pages, ${files.length} files`);
