// Copies the fresh dist/ into releases/<version>_<date>/ with a SHA-256 manifest, so any earlier
// build can be redeployed as-is (rollback). Run via `npm run release` (tests + build first).
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('No dist/ build found. Run `npm run build` first.');
  process.exit(1);
}
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const target = join(root, 'releases', `${version}_${stamp}`);
mkdirSync(target, { recursive: true });
cpSync(dist, target, { recursive: true });

const files = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(target);
const manifest = files.map((f) => ({ file: relative(target, f).replace(/\\/g, '/'), bytes: statSync(f).size, sha256: createHash('sha256').update(readFileSync(f)).digest('hex') }));
const total = manifest.reduce((s, f) => s + f.bytes, 0);
writeFileSync(join(target, 'RELEASE.json'), JSON.stringify({ version, built: new Date().toISOString(), totalBytes: total, files: manifest }, null, 2));
console.log(`Release snapshot: ${relative(root, target)}  (${manifest.length} files, ${(total / 1024 / 1024).toFixed(2)} MB)`);
console.log('To roll back: deploy that folder unchanged.');
