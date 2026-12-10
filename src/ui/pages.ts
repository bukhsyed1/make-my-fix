import { PRICING } from '../core/constants';
import { BUY_COMMERCIAL_URL, BUY_PRO_URL, SHOP_OPEN } from '../config';
import { applyLicence, licence, removeLicence } from '../licence/entitlement';
import { PARTS } from '../parts/index';
import { h } from './dom';
import { PRIVACY_LINE } from './wizard';

export function renderPricing(root: HTMLElement) {
  const free = PARTS.filter((p) => p.tier === 'free').length;
  const buy = (url: string, label: string) => (url ? h('a', { class: 'btn primary', href: url, rel: 'noopener' }, label) : h('span', { class: 'btn disabled', 'aria-disabled': 'true' }, 'Coming soon on MakerWorld'));
  root.append(
    h('section', { class: 'page' },
      h('h1', null, 'Pricing'),
      h('p', { class: 'lead' }, h('strong', null, 'One-time prices. No subscription, ever. '), 'Pay once and keep it - the app runs on your device, so there is nothing to rent.'),
      h('div', { class: 'tiers' },
        h('div', { class: 'tier' }, h('h2', null, 'Free core'), h('p', { class: 'price' }, '$0'), h('ul', null, h('li', null, `${free} everyday parts, end to end`), h('li', null, 'All fit-test coupons'), h('li', null, 'Printer calibration coupon'), h('li', null, 'STL + 3MF downloads, no watermark'), h('li', null, 'Personal use')), h('a', { class: 'btn secondary', href: '#/' }, 'Start fixing')),
        h('div', { class: 'tier featured' }, h('h2', null, 'Pro pack'), h('p', { class: 'price' }, PRICING.pro), h('ul', null, h('li', null, `All ${PARTS.length}+ parts`), h('li', null, 'All presets'), h('li', null, 'Custom port mode on the Pi enclosure'), h('li', null, 'Future part drops')), buy(BUY_PRO_URL, 'Get Pro')),
        h('div', { class: 'tier' }, h('h2', null, 'Commercial licence'), h('p', { class: 'price' }, PRICING.commercial), h('ul', null, h('li', null, 'Everything in Pro'), h('li', null, 'Right to sell prints made with the tool')), buy(BUY_COMMERCIAL_URL, 'Get Commercial')),
      ),
      SHOP_OPEN
        ? h('p', null, 'You receive a licence key by email from the store. Paste it on the ', h('a', { href: '#/licence' }, 'licence page'), ' - it is checked on your device, with no account and no server.')
        : h('p', null, 'The Pro pack is not on sale yet. Everything in the free core works today, with full-quality files.'),
      h('p', { class: 'muted' }, 'Free exports are complete, full-quality files. Pro adds parts and presets; it never changes the quality of a free file.'),
    ),
  );
}

export function renderLicence(root: HTMLElement) {
  const status = h('div', { class: 'field-msg show', role: 'status', 'aria-live': 'polite' });
  const area = h('textarea', { id: 'licence-key', rows: 4, placeholder: 'MMF1....', spellcheck: false, 'aria-describedby': 'licence-help' }) as HTMLTextAreaElement;
  const current = () => {
    const l = licence();
    return l.ok && l.payload ? `Active: ${l.tier === 'commercial' ? 'Commercial licence' : 'Pro pack'} (reference ${l.payload.id}, issued ${l.payload.iat}).` : 'No licence on this device - you are using the free core.';
  };
  const cur = h('p', { class: 'card subtle' }, current());
  root.append(
    h('section', { class: 'page narrow' },
      h('h1', null, 'Licence key'),
      cur,
      h('label', { for: 'licence-key', class: 'field-label' }, 'Paste your key'),
      area,
      h('p', { id: 'licence-help', class: 'field-tip' }, 'Keys are verified on this device with a built-in public key. Nothing is sent anywhere.'),
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn primary', onclick: async () => {
          status.textContent = 'Checking...';
          const r = await applyLicence(area.value);
          status.textContent = r.ok ? `Thanks! ${r.tier === 'commercial' ? 'Commercial licence' : 'Pro pack'} unlocked on this device.` : r.reason ?? 'That key did not work.';
          cur.textContent = current();
        } }, 'Unlock'),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => {
          removeLicence();
          cur.textContent = current();
          status.textContent = 'Key removed from this device.';
        } }, 'Remove key'),
      ),
      status,
    ),
  );
}

export function renderAbout(root: HTMLElement) {
  const clearAll = () => {
    if (!confirm('Delete everything Make My Fix saved in this browser (measurements, calibration, licence key, thumbnails)?')) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith('mmf.'))
      .forEach((k) => localStorage.removeItem(k));
    location.hash = '#/';
    location.reload();
  };
  root.append(
    h('section', { class: 'page narrow' },
      h('h1', null, 'Privacy and how it works'),
      h('p', { class: 'lead' }, PRIVACY_LINE),
      h('ul', null,
        h('li', null, 'The app is a set of static files. Every 3D shape is built on your device with deterministic code - there is no server, no database and no AI.'),
        h('li', null, 'No accounts, no uploads, no analytics, no tracking.'),
        h('li', null, 'Saved in this browser only: your units, your last measurements per part, your fit settings, your printer calibration, your licence key and the library thumbnails.'),
        h('li', null, 'After the first visit the app works offline.'),
      ),
      h('button', { type: 'button', class: 'btn ghost', onclick: clearAll }, 'Delete everything saved in this browser'),
      h('h2', null, 'Safety'),
      h('p', null, 'Do not use a printed part where heat, weight, or safety depends on it. Printed plastic is weaker and melts sooner than the original part. Never print stove or oven knobs, load-bearing or safety-critical parts, or parts that touch food.'),
      h('h2', null, 'About'),
      h('p', null, 'Make My Fix is an independent app for owners of Bambu Lab printers. It is not made or endorsed by Bambu Lab.'),
    ),
  );
}
