// Builds favicons from the club logo (white on aubergine).
// Small sizes use only the church (left part of the logo), large ones the full logo.
import sharp from 'sharp';
const logo = 'public/images/logos/jugendfreunde.png';
const trimmed = await sharp(logo).trim().toBuffer({ resolveWithObject: true });
const church = await sharp(trimmed.data).extract({ left: 0, top: 0, width: 98, height: trimmed.info.height }).trim().toBuffer();
async function icon(size, out, src, pad, round = true) {
  const w = Math.round(size * (1 - 2 * pad));
  const l = await sharp(src).resize({ width: w, height: w, fit: 'inside' }).toBuffer();
  const r = round ? Math.round(size * 0.18) : 0;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#3a0a34"/></svg>`);
  await sharp(bg).composite([{ input: l, gravity: 'center' }]).png().toFile(out);
}
await icon(32, 'public/favicon-32.png', church, 0.1);
await icon(48, 'public/favicon-48.png', church, 0.1);
await icon(96, 'public/favicon-96.png', church, 0.1);
await icon(192, 'public/favicon-192.png', church, 0.12);
await icon(512, 'public/favicon-512.png', trimmed.data, 0.08);
await icon(180, 'public/apple-touch-icon.png', church, 0.14, false);
// SVG favicon embedding the 96px PNG (keeps browsers that prefer SVG consistent)
const b64 = (await sharp('public/favicon-96.png').toBuffer()).toString('base64');
const { writeFile } = await import('node:fs/promises');
await writeFile('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><image width="96" height="96" href="data:image/png;base64,${b64}"/></svg>`);
console.log('ok');
