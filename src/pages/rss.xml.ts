import { getNews } from '../lib/util';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function GET({ site }: { site: URL }) {
  const items = (await getNews()).map((n) => {
    const url = new URL(`/aktuelles/${n.id}`, site).href;
    return `<item><title>${esc(n.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${n.data.date.toUTCString()}</pubDate></item>`;
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Vereinigung der Jugendfreunde – Aktuelles</title><link>${site.href}</link><description>Neuigkeiten der Vereinigung der Jugendfreunde Graz-Münzgraben</description>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
