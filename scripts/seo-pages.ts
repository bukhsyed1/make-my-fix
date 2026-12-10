/**
 * Build-time SEO pages. Search engines do not run the app's hash routes (#/part/...), so this
 * plugin writes plain, crawlable HTML from the same part data the app uses:
 *   - /parts/<id>/  one page per part (what it fixes, what to measure, print settings, safety)
 *   - /parts/       the full catalogue with an FAQ
 *   - /             real content inside #app (replaced by the app when it starts) + JSON-LD
 *   - sitemap.xml   every page above
 * No scripts on these pages; the app is one click away at /#/part/<id>.
 */
import type { Plugin } from 'vite';
import { GROUPS, type PartDef } from '../src/core/types';
import { WARNINGS } from '../src/core/warnings';
import { diagramFor } from '../src/diagrams/index';
import { PARTS } from '../src/parts/index';
import { SHOP_OPEN } from '../src/config';

const SITE = 'https://makemyfix.com';
const BRAND = 'Make My Fix';
const LIBRARY = PARTS.filter((p) => p.id !== 'calibration');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonLd = (data: unknown) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const partUrl = (p: PartDef) => `/parts/${p.id}/`;
const appUrl = (p: PartDef) => `/#/part/${p.id}`;
const measured = (p: PartDef) => p.params.filter((q) => q.kind === 'number' && q.letter && !q.pro);

const MARK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.3-.6-.6-2.3z"/></svg>';
const LOCK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

function clip(s: string, max: number) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:-]+$/, '') + '…';
}

function describe(p: PartDef) {
  const n = measured(p).length;
  const lead = p.useWhen.replace(/\.$/, '');
  const tail = `? Enter ${n || 'a few'} measurements, print a quick fit-test and download a custom-fit STL or 3MF for your Bambu Lab printer.${p.tier === 'free' ? ' Free.' : ''}`;
  return clip(lead + tail, 158);
}

const header = (root: string) => `<a class="skip" href="#main">Skip to content</a>
<header class="topbar"><a class="brand" href="${root}"><span class="logo" aria-hidden="true">${MARK}</span>${BRAND}</a><nav class="topnav" aria-label="Main"><a href="/parts/">Parts</a><a href="/#/calibrate">Calibrate</a></nav></header>`;

const footer = `<footer class="footer"><span>${LOCK}Measurements never leave your browser.</span><a href="/parts/">All parts</a><a href="/#/about">Privacy &amp; safety</a><span class="muted">Independent app - not made or endorsed by Bambu Lab.</span></footer>`;

function head(o: { title: string; description: string; path: string; css: string; extra?: string }) {
  const url = SITE + o.path;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${esc(o.title)}</title>
    <meta name="description" content="${esc(o.description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="theme-color" content="#ffffff" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${BRAND}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(o.title)}" />
    <meta property="og:description" content="${esc(o.description)}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="stylesheet" href="/${o.css}" />
    ${o.extra ?? ''}
  </head>`;
}

function crumbs(items: [string, string][]) {
  const html = `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([name, path], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`)).join('')}</ol></nav>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) };
  return { html, ld };
}

function partCard(p: PartDef) {
  return `<a class="part-card" href="${partUrl(p)}"><div class="card-media">${diagramFor(p.id)}</div><div class="card-text"><h3>${esc(p.name)}${p.tier === 'pro' ? '<span class="badge pro">Pro</span>' : ''}</h3><p>${esc(p.useWhen)}</p></div></a>`;
}

function catalogue(level: 'h2' | 'h3' = 'h2') {
  return GROUPS.map((g) => {
    const parts = LIBRARY.filter((p) => p.group === g);
    if (!parts.length) return '';
    return `<section class="group"><${level}>${esc(g)}<span class="count">${parts.length} ${parts.length === 1 ? 'part' : 'parts'}</span></${level}><div class="grid">${parts.map(partCard).join('')}</div></section>`;
  }).join('');
}

const FAQ: [string, string][] = [
  ['Which printers does Make My Fix work with?', 'Files are tuned for Bambu Lab printers (A1, A1 mini, P1S, P1P, X1C, H2D) and open straight in Bambu Studio. The STL also works in any other slicer.'],
  ['Do I need CAD or 3D modelling skills?', 'No. Pick the broken part, type 2 to 4 measurements from calipers or a ruler, and the app builds the model for you.'],
  ['What if my measurements are slightly off?', 'Every part has a small fit-test coupon that prints in a few minutes. Try it on, nudge the fit tighter or looser, then print the real part.'],
  ['Are my measurements uploaded anywhere?', 'No. The models are built on your own device. There is no account, no upload and no tracking, and the app works offline after the first visit.'],
  ['Is it free?', `Yes. ${LIBRARY.filter((p) => p.tier === 'free').length} everyday parts are free, with full-quality STL and 3MF files and no watermark.${SHOP_OPEN ? ' A one-time Pro pack adds the rest.' : ' A one-time Pro pack with more parts is coming soon.'}`],
  ['Which filament should I use?', 'Each part page lists a material. PETG is the usual choice; parts for dishwashers, hot garages or outdoors need PETG or ASA. Never print parts for stoves, ovens or anything safety-critical.'],
];

function partPage(p: PartDef, css: string) {
  const title = [`${p.name} replacement - 3D print one that fits | ${BRAND}`, `${p.name} - 3D print a replacement | ${BRAND}`, `${p.name} | ${BRAND}`].find((t) => t.length <= 66) ?? `${p.name} | ${BRAND}`;
  const description = describe(p);
  const bc = crumbs([['Home', '/'], ['Parts', '/parts/'], [p.name, partUrl(p)]]);
  const params = measured(p);
  const related = (p.related ?? []).map((id) => PARTS.find((q) => q.id === id)).filter((q): q is PartDef => !!q && q.id !== 'calibration');
  const sameGroup = LIBRARY.filter((q) => q.group === p.group && q.id !== p.id && !related.includes(q));
  const more = [...related, ...sameGroup].slice(0, 4);
  const pro = p.tier === 'pro';
  const cta = `<a class="btn primary big" href="${appUrl(p)}">Size my ${esc(p.name.toLowerCase())}</a>`;
  const pageLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: SITE + partUrl(p),
    isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' },
    about: { '@type': 'Thing', name: p.name, description: p.useWhen },
  };
  const profile = p.profile;
  return `${head({ title, description, path: partUrl(p), css, extra: jsonLd(bc.ld) + jsonLd(pageLd) })}
  <body>
    <div id="app">
${header('/')}
<main id="main">
  <article class="page seo-part">
    ${bc.html}
    <div class="seo-hero">
      <div>
        <p class="eyebrow">${esc(p.group)}${pro ? ' · <span class="badge pro">Pro</span>' : ' · Free'}</p>
        <h1>${esc(p.name)}: print a replacement that fits</h1>
        <p class="lead">${esc(p.useWhen)}. ${esc(p.identify)}</p>
        <div class="row">${cta}<a class="btn secondary" href="/parts/">Browse all parts</a></div>
        ${pro ? `<p class="field-tip">You can measure and preview this part for free. ${SHOP_OPEN ? 'Printing files come with the one-time Pro pack.' : 'Printing files will come with the one-time Pro pack, coming soon.'}</p>` : '<p class="field-tip">Free, with full-quality STL and 3MF files. No account needed.</p>'}
      </div>
      <figure class="seo-diagram">${diagramFor(p.id)}<figcaption>Measuring guide: the letters match the boxes in the app.</figcaption></figure>
    </div>

    <h2>What to measure</h2>
    ${params.length ? `<ol class="spec-list">${params.map((q) => `<li><span class="spec-letter">${esc((q as { letter?: string }).letter ?? '')}</span><div><strong>${esc(q.label)}</strong>${q.tip ? `<p>${esc(q.tip)}</p>` : ''}</div></li>`).join('')}</ol>` : '<p>Pick the size options in the app; no measuring needed.</p>'}
    ${p.noCalipers ? `<p class="card subtle">${esc(p.noCalipers)}</p>` : ''}

    <h2>How it works</h2>
    <ol class="steps">
      <li><strong>Measure.</strong> Enter the ${params.length ? `${params.length} measurement${params.length === 1 ? '' : 's'}` : 'options'} above in millimetres or inches.</li>
      <li><strong>Preview.</strong> See the 3D model update live, with every dimension labelled.</li>
      <li><strong>Fit-test.</strong> ${esc(p.coupon)}</li>
      <li><strong>Print.</strong> Download a 3MF for Bambu Studio or an STL for any slicer.</li>
    </ol>

    <h2>Recommended print settings</h2>
    <dl class="settings">
      <div><dt>Material</dt><dd>${esc(profile.material)}${profile.materialNote ? ` - ${esc(profile.materialNote)}` : ''}</dd></div>
      <div><dt>Layer height</dt><dd>${profile.layerHeight} mm</dd></div>
      <div><dt>Walls</dt><dd>${profile.walls}</dd></div>
      <div><dt>Infill</dt><dd>${esc(profile.infill)}</dd></div>
      <div><dt>Supports</dt><dd>${esc(profile.supports)}</dd></div>
      <div><dt>Orientation</dt><dd>${esc(profile.orientation)}</dd></div>
    </dl>

    ${p.warnings.length ? `<h2>Safety</h2>${p.warnings.map((k) => `<div class="warning ${WARNINGS[k].level}"><strong>${esc(WARNINGS[k].title)}</strong><p>${esc(WARNINGS[k].body)}</p></div>`).join('')}` : ''}

    <div class="card callout seo-cta"><div><strong>Ready to fix it?</strong> Everything runs in your browser - your measurements never leave your device.</div>${cta}</div>

    ${more.length ? `<h2>Related parts</h2><div class="grid">${more.map(partCard).join('')}</div>` : ''}
  </article>
</main>
${footer}
    </div>
  </body>
</html>
`;
}

function cataloguePage(css: string) {
  const title = `${LIBRARY.length} 3D-printable replacement parts that fit | ${BRAND}`;
  const description = clip(`Replacement knobs, clips, feet, hooks, brackets and appliance parts you can size to your own measurements and 3D print on a Bambu Lab printer. ${LIBRARY.filter((p) => p.tier === 'free').length} parts are free.`, 158);
  const bc = crumbs([['Home', '/'], ['Parts', '/parts/']]);
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const listLd = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Make My Fix parts', numberOfItems: LIBRARY.length, itemListElement: LIBRARY.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: SITE + partUrl(p) })) };
  return `${head({ title, description, path: '/parts/', css, extra: jsonLd(bc.ld) + jsonLd(listLd) + jsonLd(faqLd) })}
  <body>
    <div id="app">
${header('/')}
<main id="main">
  <div class="page">
    ${bc.html}
    <h1>Replacement parts you can 3D print to fit</h1>
    <p class="lead">Every part here is a parametric model: you type the measurements of the broken piece, and ${BRAND} builds a model that fits it. Print a quick fit-test, then download an STL or 3MF for Bambu Studio.</p>
    <div class="row"><a class="btn primary big" href="/">Open the part finder</a></div>
    ${catalogue()}
    <h2>Questions</h2>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</main>
${footer}
    </div>
  </body>
</html>
`;
}

/** Real content for the home page, shown before the app starts (and to crawlers that do not run it). */
function homeShell() {
  return `
${header('/')}
<main id="main" class="prerender">
  <section class="hero">
    <h1>Something broke? Print the part that fits.</h1>
    <p class="lead">Pick the part, enter 2 to 4 measurements, print a quick fit-test, then download a ready-to-print file for Bambu Studio. No CAD, no account.</p>
    <p class="privacy">${LOCK}Measurements never leave your browser. Nothing is uploaded - files are made on your device.</p>
  </section>
  ${catalogue()}
</main>
${footer}`;
}

function homeLd() {
  return [
    jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE + '/', description: 'Measure-to-fit 3D printable repair parts for Bambu Lab printers.' }),
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: BRAND,
      url: SITE + '/',
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Any (runs in the web browser)',
      browserRequirements: 'Requires JavaScript and WebAssembly',
      description: 'Pick a broken household part, enter a few measurements, print a fit-test and download a custom-fit STL or 3MF for Bambu Lab printers. Runs entirely on your device.',
      image: SITE + '/og-image.png',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }),
  ].join('\n    ');
}

export function seoPages(): Plugin {
  return {
    name: 'mmf-seo-pages',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace('<div id="app"></div>', `<div id="app">${homeShell()}</div>`).replace('</head>', `  ${homeLd()}\n  </head>`);
      },
    },
    generateBundle(_opts, bundle) {
      const css = Object.keys(bundle).find((f) => /^assets\/index-.*\.css$/.test(f));
      if (!css) throw new Error('seo-pages: main CSS not found in bundle');
      for (const p of LIBRARY) this.emitFile({ type: 'asset', fileName: `parts/${p.id}/index.html`, source: partPage(p, css) });
      this.emitFile({ type: 'asset', fileName: 'parts/index.html', source: cataloguePage(css) });
      const today = new Date().toISOString().slice(0, 10);
      const urls = ['/', '/parts/', ...LIBRARY.map(partUrl)];
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
    },
  };
}
