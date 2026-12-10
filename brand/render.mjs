// Renders Make My Fix brand assets (PNG icons, favicon.ico, social share image) into <out>.
import { Resvg } from '@resvg/resvg-js';
import { decompress } from 'wawoff2';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const fontDir = 'fonts-ttf';
mkdirSync(fontDir, { recursive: true });
const fontSrc = {
  'sg700.ttf': 'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2',
  'inter400.ttf': 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2',
  'inter500.ttf': 'node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2',
  'inter600.ttf': 'node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2',
};
const fontFiles = [];
for (const [name, src] of Object.entries(fontSrc)) {
  const p = join(fontDir, name);
  writeFileSync(p, await decompress(readFileSync(src)));
  fontFiles.push(p);
}

const WRENCH = 'M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.3-.6-.6-2.3z';
const GRAD = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7953f"/><stop offset="1" stop-color="#e2580f"/></linearGradient></defs>';
const glyph = (tx, ty, s) => `<path transform="translate(${tx} ${ty}) scale(${s})" d="${WRENCH}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

// Rounded tile (favicon / apple-touch) and full-bleed maskable tile (Android safe zone = centre 80%).
const tile = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${GRAD}<rect width="64" height="64" rx="${rx}" fill="url(#g)"/>${glyph(7.8, 4.7, 2.2)}</svg>`;
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${GRAD}<rect width="64" height="64" fill="url(#g)"/>${glyph(14.4, 12.2, 1.6)}</svg>`;
// Apple adds its own rounded corners; a square tile with a smaller glyph looks right there.
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${GRAD}<rect width="64" height="64" fill="url(#g)"/>${glyph(11.2, 8.7, 1.9)}</svg>`;

function png(svg, size, opts = {}) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: size }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Inter' }, ...opts }).render().asPng();
}

writeFileSync(join(out, 'icon-192.png'), png(tile(15), 192));
writeFileSync(join(out, 'icon-512.png'), png(tile(15), 512));
writeFileSync(join(out, 'icon-maskable-512.png'), png(maskable, 512));
writeFileSync(join(out, 'apple-touch-icon.png'), png(apple, 180));
writeFileSync(join(out, 'maskable.svg'), maskable);

// favicon.ico holding 16, 32 and 48 px PNGs.
const sizes = [16, 32, 48];
const imgs = sizes.map((s) => png(tile(s <= 16 ? 12 : 15), s));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(imgs[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += imgs[i].length;
});
writeFileSync(join(out, 'favicon.ico'), Buffer.concat([header, ...imgs]));

// Social share image, 1200 x 630.
const pill = (x, label, w) => `<g transform="translate(${x} 452)"><rect width="${w}" height="52" rx="26" fill="#fff" stroke="#ece6df"/><circle cx="28" cy="26" r="5" fill="#f26b1d"/><text x="44" y="33" font-family="Inter" font-weight="600" font-size="21" fill="#18181b">${label}</text></g>`;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
${GRAD}
<defs>
  <radialGradient id="peach" cx="0.85" cy="0.1" r="0.75"><stop offset="0" stop-color="#ffe2cc"/><stop offset="1" stop-color="#fffaf6" stop-opacity="0"/></radialGradient>
  <radialGradient id="blue" cx="0.05" cy="1" r="0.6"><stop offset="0" stop-color="#e3ecff"/><stop offset="1" stop-color="#fffaf6" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#e6ddd3"/></pattern>
  <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0.35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="m"><rect width="1200" height="630" fill="url(#fade)"/></mask>
</defs>
<rect width="1200" height="630" fill="#fffaf6"/>
<rect width="1200" height="630" fill="url(#peach)"/>
<rect width="1200" height="630" fill="url(#blue)"/>
<rect width="1200" height="630" fill="url(#dots)" mask="url(#m)"/>
<g transform="translate(88 84)">
  <rect width="76" height="76" rx="18" fill="url(#g)"/>
  ${glyph(9.3, 5.6, 2.6)}
  <text x="98" y="52" font-family="Space Grotesk" font-weight="700" font-size="40" letter-spacing="-0.8" fill="#18181b">Make My Fix</text>
</g>
<text x="86" y="280" font-family="Space Grotesk" font-weight="700" font-size="74" letter-spacing="-2.2" fill="#18181b">Something broke?</text>
<text x="86" y="364" font-family="Space Grotesk" font-weight="700" font-size="74" letter-spacing="-2.2" fill="#f26b1d">Print the part that fits.</text>
<text x="88" y="414" font-family="Inter" font-weight="400" font-size="26" fill="#6b6b76">Measure-to-fit repair parts for Bambu Lab printers. Ready for Bambu Studio.</text>
${pill(88, 'STL + 3MF', 168)}${pill(272, 'Fit-test first', 196)}${pill(484, 'Nothing uploaded', 236)}
<text x="1112" y="568" text-anchor="end" font-family="Inter" font-weight="500" font-size="24" fill="#6b6b76">makemyfix.com</text>
</svg>`;
writeFileSync(join(out, 'og-image.svg'), og);
writeFileSync(join(out, 'og-image.png'), png(og, 1200));
console.log('done');
