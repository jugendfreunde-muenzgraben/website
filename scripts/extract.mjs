// Pull main content text out of scraped Joomla pages -> scrape/text/*.md (rough)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const m = JSON.parse(await readFile('scrape/manifest.json', 'utf8'));
await mkdir('scrape/text', { recursive: true });
for (const p of m.pages) {
  const html = await readFile(p.dest, 'utf8');
  const main = (html.match(/<div id="main">([\s\S]*?)<div id="close">/) || html.match(/<body[^>]*>([\s\S]*)<\/body>/))[1];
  const txt = main.replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
    .replace(/<img [^>]*src="([^"]+)"[^>]*>/g, '![]($1)')
    .replace(/<h(\d)[^>]*>/g, (_, n) => '\n' + '#'.repeat(+n) + ' ').replace(/<\/h\d>/g, '\n')
    .replace(/<li[^>]*>/g, '\n- ').replace(/<(br|\/p|\/div|\/tr)[^>]*>/g, '\n').replace(/<\/td>/g, ' | ')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
  const name = (p.url === '/' ? 'home' : p.url.slice(1).replace(/\//g, '__')) + '.md';
  await writeFile('scrape/text/' + name, `<!-- source: ${m.origin}${p.url} -->\n\n` + txt + '\n');
}
