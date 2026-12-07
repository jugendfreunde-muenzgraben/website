// Generates social preview images (1200x630) into public/images/og/. Run: node scripts/og-images.mjs
import sharp from 'sharp';
const W = 1200, H = 630, V = '#3a0a34', L = '#92c13b';
const font = `font-family="Arial Black, Segoe UI Black, Arial, sans-serif" font-weight="900"`;
const logo = await sharp('public/images/logos/jugendfreunde.png').resize(360).toBuffer();

// Flohmarkt: flyer headline left, toy tiles right
const names = ['ball', 'schaukelpferd', 'stapelturm', 'bausteine', 'teddy', 'auto', 'schiff', 'lokomotive', 'trommel'];
const tiles = await Promise.all(names.map((n) => sharp(`public/images/flohmarkt/${n}.webp`).resize(190, 190).png().toBuffer()));
const text = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <text x="50" y="140" ${font} font-size="78" fill="${V}">SPIELZEUG</text>
  <text x="44" y="295" ${font} font-size="160" fill="${L}">FLOH</text>
  <text x="50" y="395" ${font} font-size="78" fill="${V}">MARKT</text>
  <text x="54" y="460" font-family="Arial, sans-serif" font-size="30" fill="${V}">KINDERFLOHMARKT IN GRAZ</text>
  <rect x="0" y="540" width="${W}" height="90" fill="${V}"/>
  <text x="54" y="598" font-family="Arial, sans-serif" font-weight="700" font-size="32" fill="#fff">Spielzeug &amp; Kinderkleidung · Albertussaal Münzgraben</text>
</svg>`);
await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } })
  .composite([{ input: text, left: 0, top: 0 }, ...tiles.map((t, i) => ({ input: t, left: 600 + (i % 3) * 196, top: 30 + Math.floor(i / 3) * 168 }))])
  .png({ compressionLevel: 9 }).toFile('public/images/og/og-flohmarkt.png');

// Default: logo + claim on aubergine
const def = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${V}"/>
  <rect x="0" y="${H - 18}" width="${W}" height="18" fill="${L}"/>
  <text x="80" y="390" ${font} font-size="64" fill="#fff">Wir sind da, wenn die</text>
  <text x="80" y="470" ${font} font-size="64" fill="${L}">Jugend <tspan fill="#fff">uns braucht.</tspan></text>
  <text x="80" y="540" font-family="Arial, sans-serif" font-size="30" fill="#e6d6e3">Vereinigung der Jugendfreunde · Graz-Münzgraben · seit 1961</text>
</svg>`);
await sharp(def).composite([{ input: logo, left: 80, top: 70 }]).png({ compressionLevel: 9 }).toFile('public/images/og/og-default.png');
console.log('og images written');
