import { DEFAULT_FIT } from '../core/fit';
import * as store from '../core/storage';
import type { Params } from '../core/types';
import { download, make3mf, makeStls } from '../export/files';
import { CAL_HOLE_STEPS, CAL_PEG_STEPS, boreOffsetForHole, pegOffsetForPeg } from '../geometry/calibration';
import { calibrationDef, defaults } from '../parts/index';
import { clear, debounce, h } from './dom';
import { geometry, StaleError } from './geometry-client';
import { paramInput } from './param-input';
import { Preview } from './preview';

let preview: Preview | null = null;

export function disposeCalibrate() {
  preview?.dispose();
  preview = null;
}

/** Per-printer calibration (Section 9): print once, pick the hole and peg that fit, stored locally. */
export function renderCalibrate(root: HTMLElement) {
  const saved = store.getCalibration();
  let params: Params = { ...defaults(calibrationDef), ...(saved ? { refDia: saved.refDia } : {}) };
  disposeCalibrate();
  preview = new Preview();
  const pv = preview;
  const build = async () => {
    pv.setStatus('Building the plate...');
    try {
      const r = await geometry.build(calibrationDef, params, DEFAULT_FIT, 'full');
      pv.show(r, 'calibration');
    } catch (e) {
      if (!(e instanceof StaleError)) pv.setStatus((e as Error).message, 'error');
    }
  };
  const later = debounce(build, 100);
  const status = h('div', { class: 'field-msg show', role: 'status', 'aria-live': 'polite' });
  const dl = async (kind: '3mf' | 'stl') => {
    const r = geometry.cached(calibrationDef, params, DEFAULT_FIT, 'full') ?? (await geometry.build(calibrationDef, params, DEFAULT_FIT, 'full'));
    if (kind === '3mf') download(make3mf(calibrationDef, params, DEFAULT_FIT, 'full', r.bodies));
    else makeStls(calibrationDef, params, 'full', r.bodies).forEach(download);
    status.textContent = 'Downloaded. Print it in your usual material and settings.';
  };
  const ref = () => Number(params.refDia);
  const holeList = h('div', { class: 'segmented wrap' });
  const pegList = h('div', { class: 'segmented wrap' });
  const fillChoices = () => {
    clear(holeList);
    clear(pegList);
    CAL_HOLE_STEPS.forEach((s, i) => holeList.appendChild(h('label', { class: 'seg' }, h('input', { type: 'radio', name: 'cal-hole', value: String(i), checked: saved?.holeIndex === i }), h('span', null, `${i + 1}`, h('small', null, ` ${(ref() + s).toFixed(2)} mm`)))));
    CAL_PEG_STEPS.forEach((s, i) => pegList.appendChild(h('label', { class: 'seg' }, h('input', { type: 'radio', name: 'cal-peg', value: String(i), checked: saved?.pegIndex === i }), h('span', null, `${i + 1}`, h('small', null, ` ${(ref() + s).toFixed(2)} mm`)))));
  };
  fillChoices();
  const current = h('div', { class: 'card subtle', role: 'status' });
  const showCurrent = () => {
    const c = store.getCalibration();
    current.textContent = c ? `Saved on this device: bores ${c.boreOffset >= 0 ? '+' : ''}${c.boreOffset.toFixed(2)} mm, pegs ${c.pegOffset >= 0 ? '+' : ''}${c.pegOffset.toFixed(2)} mm (${c.date}). Applied to every part.` : 'Not calibrated yet - the app uses the standard allowance (holes +0.2 mm).';
  };
  showCurrent();
  const save = () => {
    const hole = root.querySelector<HTMLInputElement>('input[name="cal-hole"]:checked');
    const peg = root.querySelector<HTMLInputElement>('input[name="cal-peg"]:checked');
    if (!hole && !peg) {
      status.textContent = 'Pick the hole that fits (and the peg, if you tested one) first.';
      return;
    }
    const hi = hole ? Number(hole.value) : null;
    const pi = peg ? Number(peg.value) : null;
    store.setCalibration({ boreOffset: hi === null ? 0 : boreOffsetForHole(hi), pegOffset: pi === null ? 0 : pegOffsetForPeg(pi), refDia: ref(), holeIndex: hi, pegIndex: pi, date: new Date().toISOString().slice(0, 10) });
    store.setCalibrationOffered();
    showCurrent();
    status.textContent = 'Saved. Every bore and peg from now on uses your printer’s numbers.';
  };
  const reset = () => {
    store.clearCalibration();
    root.querySelectorAll<HTMLInputElement>('input[name="cal-hole"], input[name="cal-peg"]').forEach((i) => (i.checked = false));
    showCurrent();
    status.textContent = 'Calibration removed.';
  };
  const refInput = paramInput(calibrationDef.params[0], params.refDia, (_k, v, live) => {
    params = { ...params, refDia: v };
    fillChoices();
    if (live) later();
    else build();
  });
  root.append(
    h(
      'div',
      { class: 'wizard' },
      h('div', { class: 'wizard-head' }, h('a', { href: '#/', class: 'back-link' }, '← All parts'), h('h1', { class: 'part-title' }, 'Calibrate your printer (one time)')),
      h(
        'div',
        { class: 'wizard-body' },
        h('section', { class: 'wizard-viewer', 'aria-label': '3D preview' }, pv.el),
        h(
          'div',
          { class: 'wizard-panel' },
          h('p', { class: 'lead' }, 'Every printer makes holes a little small. This plate finds out by how much, so the first print of every part fits.'),
          h('ol', { class: 'steps-list' },
            h('li', null, 'Find something round you know the exact size of - a 6 mm drill bit shank is ideal. Enter its size.'),
            h('li', null, 'Download and print the plate (about 10 minutes) in the material you use most.'),
            h('li', null, 'Holes: find the smallest numbered hole that slides onto your reference without forcing. Count the dots next to it.'),
            h('li', null, 'Pegs (optional): if you have a hole of the reference size, find the largest peg that goes in without forcing.'),
            h('li', null, 'Pick those numbers below and save.'),
          ),
          refInput,
          h('div', { class: 'downloads' }, h('button', { type: 'button', class: 'btn primary big', onclick: () => dl('3mf') }, 'Download calibration 3MF', h('span', { class: 'btn-sub' }, 'for Bambu Studio')), h('button', { type: 'button', class: 'btn secondary', onclick: () => dl('stl') }, 'Download STL')),
          h('fieldset', { class: 'field field-choice' }, h('legend', { class: 'field-label' }, 'Which hole slides on? (smallest that fits)'), holeList),
          h('fieldset', { class: 'field field-choice' }, h('legend', { class: 'field-label' }, 'Which peg goes in? (largest that fits - optional)'), pegList),
          h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onclick: save }, 'Save my printer’s fit'), h('button', { type: 'button', class: 'btn ghost', onclick: reset }, 'Clear calibration')),
          status,
          current,
          h('p', { class: 'muted' }, 'Stored only in this browser. Calibrate again if you change printer, nozzle or material.'),
        ),
      ),
    ),
  );
  build();
}
