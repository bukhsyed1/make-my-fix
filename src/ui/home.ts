import { DEFAULT_FIT } from '../core/fit';
import { GROUPS, type PartDef } from '../core/types';
import { diagramFor } from '../diagrams/index';
import { tier } from '../licence/entitlement';
import { PARTS, defaults, searchParts } from '../parts/index';
import { clear, h, icon, svgNode } from './dom';
import { createGeometryClient } from './geometry-client';
import { renderThumbnail } from './preview';
import { PRIVACY_LINE } from './wizard';

const THUMB_VERSION = 'v1';
const thumbKey = (id: string) => `mmf.thumb.${THUMB_VERSION}.${id}`;
let thumbClient: ReturnType<typeof createGeometryClient> | null = null;
let thumbRun = 0;

function card(def: PartDef): HTMLElement {
  const locked = def.tier === 'pro' && tier() === 'free';
  let cached: string | null = null;
  try {
    cached = localStorage.getItem(thumbKey(def.id));
  } catch {
    /* no storage */
  }
  const media = h('div', { class: 'card-media', 'data-thumb': def.id });
  if (cached) media.appendChild(h('img', { src: cached, alt: '', loading: 'lazy', width: 220, height: 220 }));
  else media.appendChild(svgNode(diagramFor(def.id)));
  return h(
    'a',
    { class: 'part-card', href: `#/part/${def.id}` },
    media,
    h('div', { class: 'card-text' }, h('h3', null, def.name, def.tier === 'pro' ? h('span', { class: `badge ${locked ? 'pro' : 'pro owned'}` }, 'Pro') : null), h('p', null, def.useWhen)),
  );
}

/** Render a real 3D thumbnail of each default part, locally, one at a time; cached on this device. */
async function fillThumbnails(root: HTMLElement) {
  const run = ++thumbRun;
  const targets = [...root.querySelectorAll<HTMLElement>('.card-media[data-thumb]')].filter((m) => !m.querySelector('img'));
  if (!targets.length) return;
  thumbClient ??= createGeometryClient();
  for (const m of targets) {
    if (run !== thumbRun || !m.isConnected) return;
    const def = PARTS.find((p) => p.id === m.dataset.thumb);
    if (!def) continue;
    try {
      const r = await thumbClient.build(def, defaults(def), DEFAULT_FIT, 'full');
      const url = renderThumbnail(r);
      if (!url) return;
      try {
        localStorage.setItem(thumbKey(def.id), url);
      } catch {
        /* storage full: show it anyway */
      }
      document.querySelectorAll<HTMLElement>(`.card-media[data-thumb="${def.id}"]`).forEach((el) => {
        clear(el);
        el.appendChild(h('img', { src: url, alt: '', width: 220, height: 220 }));
      });
    } catch {
      /* keep the diagram */
    }
    await new Promise((r) => setTimeout(r, 30));
  }
}

export function renderHome(root: HTMLElement, query = '') {
  const results = h('div', { class: 'library', 'aria-live': 'polite' });
  const input = h('input', {
    type: 'search',
    id: 'part-search',
    class: 'search',
    placeholder: 'What broke? Try "fridge foot", "knob", "shelf peg"...',
    value: query,
    autocomplete: 'off',
    'aria-label': 'Search for the broken part',
  });
  const draw = () => {
    clear(results);
    const q = input.value;
    if (q.trim()) {
      const found = searchParts(q);
      if (!found.length) results.appendChild(h('p', { class: 'empty' }, `Nothing matches "${q}". Try the broken thing in plain words, like "knob", "foot", "clip" or "handle".`));
      else results.appendChild(h('div', { class: 'grid' }, found.map(card)));
    } else {
      for (const g of GROUPS) {
        const parts = PARTS.filter((p) => p.group === g);
        if (!parts.length) continue;
        results.appendChild(h('section', { class: 'group' }, h('h2', null, g, h('span', { class: 'count' }, `${parts.length} ${parts.length === 1 ? 'part' : 'parts'}`)),h('div', { class: 'grid' }, parts.map(card))));
      }
    }
    fillThumbnails(results);
  };
  input.addEventListener('input', () => {
    draw();
    const q = input.value.trim();
    history.replaceState(null, '', q ? `#/?q=${encodeURIComponent(q)}` : '#/');
  });
  root.append(
    h(
      'section',
      { class: 'hero' },
      h(
        'dl',
        { class: 'hero-spec', 'aria-label': 'At a glance' },
        [
          [String(PARTS.filter((p) => p.id !== 'calibration').length), 'repair parts, sized to your measurements'],
          ['0', 'bytes uploaded. Everything runs on your device'],
          ['STL + 3MF', 'files ready for Bambu Studio'],
        ].map(([v, l]) => h('div', null, h('dt', null, v), h('dd', null, l))),
      ),
      h('h1', null, 'Something broke? Print the part that fits.'),
      h('p', { class: 'lead' }, 'Pick the part, enter 2 to 4 measurements, print a quick fit-test, then download a ready-to-print file for Bambu Studio. No CAD, no account.'),
      h('div', { class: 'search-wrap' }, input),
      h('p', { class: 'privacy' }, icon('lock'), PRIVACY_LINE, ' Nothing is uploaded - files are made on your device.'),
      h('ol', { class: 'how' }, ['Identify', 'Measure', 'Preview', 'Fit-test', 'Export'].map((s, i) => h('li', null, h('span', { class: 'step-num' }, String(i + 1)), s))),
    ),
    results,
    h('aside', { class: 'card callout' }, h('strong', null, 'New here? '), 'Print the one-time ', h('a', { href: '#/calibrate' }, 'printer calibration coupon'), ' first - every part fits better after it.'),
  );
  draw();
  setTimeout(() => input.focus({ preventScroll: true }), 0);
}
