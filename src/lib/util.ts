import { getCollection } from 'astro:content';

export const fmtDate = (d: Date) => d.toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });

export async function getNews() {
  return (await getCollection('news', (e) => !e.data.draft)).sort((a, b) => +b.data.date - +a.data.date);
}

export const categorySlugs: Record<string, string> = {
  'Einladungen': 'einladungen',
  'Vereinsnachrichtenblätter': 'vereinsnachrichtenblaetter',
  'Vereinsunterlagen': 'vereinsunterlagen',
  'Protokolle': 'protokolle',
};

export async function getDownloads(category?: string) {
  const all = await getCollection('downloads', (e) => !category || e.data.category === category);
  return all.sort((a, b) => b.data.year - a.data.year || (b.data.sort ?? 0) - (a.data.sort ?? 0) || a.data.title.localeCompare(b.data.title, 'de'));
}

export function groupByYear<T extends { data: { year: number } }>(items: T[]) {
  const m = new Map<number, T[]>();
  for (const i of items) m.set(i.data.year, [...(m.get(i.data.year) ?? []), i]);
  return [...m.entries()];
}

export const fileType = (f: string) => (f.split('.').pop() ?? '').toUpperCase();
