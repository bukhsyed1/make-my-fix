import { getPart } from './parts/index';
import { disposeCalibrate, renderCalibrate } from './ui/calibrate';
import { clear, h, icon } from './ui/dom';
import { installRangeFill } from './ui/range-fill';
import { renderHome } from './ui/home';
import { SHOP_OPEN } from './config';
import { renderAbout, renderLicence, renderPricing } from './ui/pages';
import { currentUnits, onUnitsChange, toggleUnits } from './ui/units';
import { STEPS, Wizard, PRIVACY_LINE, type StepName } from './ui/wizard';

/** Hash routes: #/  #/part/<id>[/<step>]  #/calibrate  #/pricing  #/licence  #/about */
let wizard: Wizard | null = null;
let main: HTMLElement;

function unitsToggle(): HTMLElement {
  const make = (u: 'mm' | 'in') => {
    const b = h('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(currentUnits() === u), onclick: () => toggleUnits(u) }, u);
    return b;
  };
  const wrap = h('div', { class: 'units', role: 'group', 'aria-label': 'Units' }, make('mm'), make('in'));
  onUnitsChange(() => wrap.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === currentUnits()))));
  return wrap;
}

export function mountApp(root: HTMLElement) {
  main = h('main', { id: 'main', tabindex: '-1' });
  root.replaceChildren(); // drop the pre-rendered page that crawlers and first paint see
  root.append(
    h('a', { class: 'skip', href: '#main', onclick: (e: Event) => { e.preventDefault(); main.focus(); } }, 'Skip to content'),
    h(
      'header',
      { class: 'topbar' },
      h('a', { class: 'brand', href: '#/' }, h('span', { class: 'logo', 'aria-hidden': 'true' }, icon('mark')), 'Make My Fix'),
      h('nav', { class: 'topnav', 'aria-label': 'Main' }, h('a', { href: '#/' }, 'Parts'), h('a', { href: '#/calibrate' }, 'Calibrate'), ...(SHOP_OPEN ? [h('a', { href: '#/pricing' }, 'Pricing'), h('a', { href: '#/licence' }, 'Licence')] : [])),
      unitsToggle(),
    ),
    main,
    h('footer', { class: 'footer' }, h('span', null, icon('lock'), PRIVACY_LINE), h('a', { href: '/parts/' }, 'All parts'), h('a', { href: '#/about' }, 'Privacy & safety'), h('span', { class: 'muted' }, 'Independent app - not made or endorsed by Bambu Lab.')),
  );
  installRangeFill(root);
  window.addEventListener('hashchange', route);
  route();
}

function markNav(section: string) {
  document.querySelectorAll<HTMLAnchorElement>('.topnav a').forEach((a) => {
    const target = a.getAttribute('href')!.slice(2) || 'part';
    if (target === section) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function route() {
  const hash = location.hash || '#/';
  const [path, query] = hash.slice(1).split('?');
  const seg = path.split('/').filter(Boolean);
  markNav(seg[0] ?? 'part');
  if (seg[0] === 'part' && seg[1]) {
    const def = getPart(seg[1]);
    if (!def || def.id === 'calibration') return notFound();
    const step = (STEPS as readonly string[]).includes(seg[2]) ? (seg[2] as StepName) : 'identify';
    if (!wizard || wizard.def.id !== def.id) {
      teardown();
      wizard = new Wizard(def);
      main.appendChild(wizard.el);
      document.title = `${def.name} - Make My Fix`;
    }
    wizard.setStep(step);
    window.scrollTo({ top: 0 });
    return;
  }
  teardown();
  window.scrollTo({ top: 0 });
  const params = new URLSearchParams(query ?? '');
  switch (seg[0] ?? '') {
    case '':
      document.title = 'Make My Fix - 3D print replacement parts that fit';
      return renderHome(main, params.get('q') ?? '');
    case 'calibrate':
      document.title = 'Calibrate your printer - Make My Fix';
      return renderCalibrate(main);
    case 'pricing':
      document.title = 'Pricing - Make My Fix';
      return renderPricing(main);
    case 'licence':
      document.title = 'Licence - Make My Fix';
      return renderLicence(main);
    case 'about':
      document.title = 'Privacy - Make My Fix';
      return renderAbout(main);
    default:
      return notFound();
  }
}

function teardown() {
  wizard?.destroy();
  wizard = null;
  disposeCalibrate();
  clear(main);
}

function notFound() {
  teardown();
  main.append(h('section', { class: 'page narrow' }, h('h1', null, 'Page not found'), h('p', null, 'That part or page does not exist. '), h('a', { class: 'btn primary', href: '#/' }, 'Back to all parts')));
}
