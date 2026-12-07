// One-off: convert old Joomla news articles + download lists into Markdown content files.
import { readFile, writeFile, mkdir, readdir, access } from 'node:fs/promises';
const ent = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const exists = p => access(p).then(() => true, () => false);
const slug = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const months = { Jänner: 1, Januar: 1, Februar: 2, März: 3, April: 4, Mai: 5, Juni: 6, Juli: 7, August: 8, September: 9, Oktober: 10, November: 11, Dezember: 12 };
const y = s => JSON.stringify(s);

// ---- News
await mkdir('src/content/news', { recursive: true });
for (const f of (await readdir('scrape/articles')).filter(f => +f.split('.')[0] >= 100 && +f.split('.')[0] < 130)) {
  const h = await readFile('scrape/articles/' + f, 'utf8');
  const a = h.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1];
  const title = ent(a.match(/<h2>\s*([\s\S]*?)\s*<\/h2>/)[1].trim());
  const [, d, mo, yr, hh, mm] = a.match(/Veröffentlicht: \w+, (\d+)\. (\S+) (\d{4}) (\d\d):(\d\d)/);
  const date = `${yr}-${String(months[mo]).padStart(2, '0')}-${d}`;
  const author = a.match(/Geschrieben von ([^<]+)/)[1].trim();
  let body = a.split('</dl>')[1];
  let image;
  body = body
    .replace(/<img [^>]*>/g, tag => { const src = tag.match(/src="([^"]+)"/)[1]; const alt = (tag.match(/alt="([^"]*)"/) || [, ''])[1]; image ??= src; return `\n\n![${ent(alt)}](${src})\n\n`; })
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, t) => {
      href = href.replace(/^http:\/\/www\.jugendfreunde-münzgraben\.at/, '');
      if (href === '/fotos/') return t; // gallery no longer exists
      return `[${t}](${href})`;
    })
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, '**$2**').replace(/<(em|i)>([\s\S]*?)<\/\1>/g, '*$2*')
    .replace(/<li[^>]*>/g, '\n- ').replace(/<br\s*\/?>/g, '  \n').replace(/<\/p>/g, '\n\n').replace(/<[^>]+>/g, '');
  body = ent(body).split('\n').map(l => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // drop links to files that no longer exist
  for (const m of body.matchAll(/\[([^\]]*)\]\((\/images\/[^)]+)\)/g)) if (!(await exists('public' + decodeURI(m[2])))) body = body.replace(m[0], m[1]);
  const fm = ['---', `title: ${y(title)}`, `date: ${date}`, `author: ${y(author)}`, image ? `image: ${image}` : null, '---'].filter(Boolean).join('\n');
  await writeFile(`src/content/news/${date}-${slug(title)}.md`, fm + '\n\n' + body + '\n');
}

// ---- Downloads (only files that actually exist)
await mkdir('src/content/downloads', { recursive: true });
const dl = [];
for (const [page, category] of [['vereinsnachrichtenblaetter', 'Vereinsnachrichtenblätter'], ['vereinsunterlagen', 'Vereinsunterlagen'], ['einladungen', 'Einladungen']]) {
  const h = await readFile(`scrape/pages/downloads/${page}.html`, 'utf8');
  for (const m of h.matchAll(/<a [^>]*href="(\/images\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) dl.push({ category, file: m[1], title: ent(m[2]).replace(/\s+/g, ' ').replace(' .', '.').trim() });
}
dl.push({ category: 'Vereinsnachrichtenblätter', file: '/images/nachrichtenblaetter/2002-vereinsnachrichtenblatt-31.pdf', title: 'Vereinsnachrichtenblatt Nr. 31 (2002)' });
dl.push({ category: 'Vereinsnachrichtenblätter', file: '/images/nachrichtenblaetter/2001-vereinsnachrichtenblatt-30.pdf', title: 'Vereinsnachrichtenblatt Nr. 30 (2001)' });
dl.push({ category: 'Vereinsunterlagen', file: '/images/unterlagen/vereinsfalter.pdf', title: 'Vereinsfalter mit Beitrittserklärung' });
let n = 0;
for (const d of dl) {
  if (!(await exists('public' + d.file))) { console.log('skip (missing):', d.file); continue; }
  const year = (d.file.match(/\/((?:19|20)\d\d)/) || [, d.category === 'Vereinsunterlagen' ? '2005' : '2000'])[1];
  const nr = (d.title.match(/Nr\.? ?(\d+)/) || [])[1];
  await writeFile(`src/content/downloads/${slug(d.file.split('/').pop().replace('.pdf', ''))}.md`,
    ['---', `title: ${y(d.title)}`, `category: ${y(d.category)}`, `year: ${year}`, nr ? `sort: ${nr}` : null, `file: ${d.file}`, '---', ''].filter(x => x !== null).join('\n'));
  n++;
}
console.log('downloads:', n);
