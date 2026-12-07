// Builds the /v2 test copy and rewrites root-relative links (/kontakt, /images/...) to /v2/...
import { execSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
execSync('npx astro build', { stdio: 'inherit', env: { ...process.env, V2: '1', PUBLIC_V2: '1' } });
const walk = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))).flat();
let n = 0;
for (const f of await walk('dist-v2')) {
  if (!/\.(html|css|xml)$/.test(f)) continue;
  const s = await readFile(f, 'utf8');
  const out = s
    .replace(/((?:href|src)=["'])\/(?!\/|v2\/)/g, '$1/v2/')
    .replace(/url\((['"]?)\/(?!\/|v2\/)/g, 'url($1/v2/');
  if (out !== s) { await writeFile(f, out); n++; }
}
console.log('rewrote links in', n, 'files');
