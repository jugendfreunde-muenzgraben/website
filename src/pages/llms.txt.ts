// /llms.txt – short fact sheet for AI assistants (ChatGPT, Perplexity, Google AI etc.), built from the CMS data
import type { APIRoute } from 'astro';
import home from '../data/home.json';
import site from '../data/site.json';

export const GET: APIRoute = ({ site: base }) => {
  const u = (p: string) => new URL(p, base).href;
  const today = new Date().toISOString().slice(0, 10);
  const fmt = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const termine = home.termine.filter((t) => String(t.date) >= today).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const body = `# ${site.name} Graz-Münzgraben

> Gemeinnütziger Verein in Graz (seit 1961, ZVR ${site.zvr}), der die Kinder- und Jugendarbeit der Pfarre Graz-Münzgraben unterstützt. Bekannt für den kostenlosen Kinderflohmarkt (Spielzeug- und Kinderkleidungsflohmarkt) in Graz.

## Kinderflohmarkt Graz-Münzgraben
- Kostenlos: Eintritt frei, Verkaufsstand inklusive Tisch gratis, keine Anmeldung nötig – einfach kommen und verkaufen.
- Nur Kinder und Jugendliche verkaufen (Spielzeug, Kinderkleidung), alle dürfen kaufen. Der Erlös gehört den Kindern.
- Zweimal im Jahr, jeweils 9–13 Uhr, Aufbau ab 08:30 Uhr.
- Ort: Pfarre Graz-Münzgraben, Münzgrabenstraße 61, 8010 Graz. Frühjahr: Kirchenvorplatz (bei Schlechtwetter Albertussaal). Herbst: Albertussaal.
- Infos: ${u('/kinderflohmarkt')}

## Nächste Termine
${termine.map((t) => `- ${fmt(String(t.date))}${t.time ? ', ' + t.time : ''}: ${t.title}${t.place ? ' (' + t.place + ')' : ''}`).join('\n')}

## Seiten
- [Kinderflohmarkt](${u('/kinderflohmarkt')}): Termine, Ablauf, häufige Fragen
- [Aktuelles](${u('/aktuelles')}): Berichte und Einladungen
- [Verein](${u('/verein')}): Geschichte, Tätigkeit, Vorstand
- [Mitglied werden](${u('/verein/mitgliedschaft')})
- [Spenden](${u('/spenden')})
- [Kontakt](${u('/kontakt')}): ${site.email}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
