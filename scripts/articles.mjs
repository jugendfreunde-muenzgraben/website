// Enumerate Joomla article ids, keep unique main-content bodies -> scrape/articles/
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const B = 'http://www.xn--jugendfreunde-mnzgraben-qpc.at';
await mkdir('scrape/articles', { recursive: true });
const seen = new Map();
for (let i = 1; i <= 140; i++) {
  const r = await fetch(`${B}/index.php?option=com_content&view=article&id=${i}`);
  if (r.status !== 200) continue;
  const h = await r.text();
  const main = (h.match(/<article[^>]*>([\s\S]*?)<\/article>/) || [, ''])[1];
  const text = main.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) continue;
  const k = createHash('sha1').update(text).digest('hex');
  if (seen.has(k)) { seen.get(k).push(i); continue; }
  seen.set(k, [i]);
  await writeFile(`scrape/articles/${i}.html`, h);
  console.log(i, text.slice(0, 110));
}
