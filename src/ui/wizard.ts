import { PREVIEW_DEBOUNCE_MS, type FitStep } from '../core/constants';
import { estimate, fmtEstimate, infillFraction } from '../core/estimate';
import { fitLabel, type FitSettings } from '../core/fit';
import * as store from '../core/storage';
import type { GeometryMode, GeometryResult, ParamDef, ParamValue, Params, PartDef, ValidationIssue } from '../core/types';
import { WARNINGS } from '../core/warnings';
import { diagramFor } from '../diagrams/index';
import { download, make3mf, makeStls } from '../export/files';
import { SHOP_OPEN } from '../config';
import { canExport, onLicenceChange } from '../licence/entitlement';
import { clampParam, defaults, getPart, isVisible } from '../parts/index';
import { announce, clear, debounce, h, svgNode } from './dom';
import { geometry, StaleError } from './geometry-client';
import { paramInput } from './param-input';
import { Preview } from './preview';
import { fmtLen, onUnitsChange } from './units';

export const STEPS = ['identify', 'measure', 'preview', 'coupon', 'export'] as const;
export type StepName = (typeof STEPS)[number];
const STEP_LABEL: Record<StepName, string> = { identify: 'Identify', measure: 'Measure', preview: 'Preview', coupon: 'Fit-test coupon', export: 'Export' };

export const PRIVACY_LINE = 'Measurements never leave your browser.';

/** Load saved parameters for a part, sanitised against the current definition. */
export function loadParams(def: PartDef): Params {
  const base = defaults(def);
  const saved = store.getParams(def.id);
  if (!saved) return base;
  const out: Params = { ...base };
  for (const p of [...def.params, ...(def.couponParams ?? [])]) {
    const v = saved[p.key];
    if (v === undefined) continue;
    if (p.kind === 'number' && typeof v === 'number') out[p.key] = clampParam(p, v);
    else if (p.kind === 'choice' && p.options.some((o) => o.value === v)) out[p.key] = v;
    else if (p.kind === 'toggle' && typeof v === 'boolean') out[p.key] = v;
  }
  return out;
}

export function currentFit(def: PartDef): FitSettings {
  const cal = store.getCalibration();
  return { step: store.getFitStep(def.id), boreOffset: cal?.boreOffset ?? 0, pegOffset: cal?.pegOffset ?? 0 };
}

export class Wizard {
  readonly el: HTMLElement;
  private step: StepName = 'identify';
  private params: Params;
  private fitStep: FitStep;
  private preview = new Preview();
  private panel: HTMLElement;
  private stepper: HTMLElement;
  private issuesBox: HTMLElement | null = null;
  private infoBox: HTMLElement | null = null;
  private lastResult: GeometryResult | null = null;
  private lastError: string | null = null;
  private unsub: (() => void)[] = [];
  private visibleKeys = '';
  private schedule = debounce(() => this.build(), PREVIEW_DEBOUNCE_MS);

  constructor(readonly def: PartDef) {
    this.params = loadParams(def);
    this.fitStep = store.getFitStep(def.id);
    this.panel = h('div', { class: 'wizard-panel' });
    this.stepper = h('nav', { class: 'stepper', 'aria-label': 'Steps' });
    const header = h(
      'div',
      { class: 'wizard-head' },
      h('a', { href: '#/', class: 'back-link' }, '← All parts'),
      h('h1', { class: 'part-title' }, def.name, def.tier === 'pro' ? h('span', { class: 'badge pro' }, 'Pro') : null),
      this.stepper,
    );
    this.el = h('div', { class: 'wizard' }, header, h('div', { class: 'wizard-body' }, h('section', { class: 'wizard-viewer', 'aria-label': '3D preview' }, this.preview.el), this.panel));
    this.unsub.push(onUnitsChange(() => this.renderStep()));
    this.unsub.push(onLicenceChange(() => this.renderStep()));
  }

  get fit(): FitSettings {
    const f = currentFit(this.def);
    return { ...f, step: this.fitStep };
  }

  get mode(): GeometryMode {
    return this.step === 'coupon' ? 'coupon' : 'full';
  }

  setStep(step: StepName) {
    const modeBefore = this.mode;
    this.step = step;
    this.renderStepper();
    this.renderStep();
    if (modeBefore !== this.mode || !this.lastResult) this.build();
    const title = this.panel.querySelector('h2');
    if (title instanceof HTMLElement) title.focus({ preventScroll: true });
    announce(`Step ${STEPS.indexOf(step) + 1} of 5: ${STEP_LABEL[step]}`);
  }

  destroy() {
    this.schedule.cancel();
    this.unsub.forEach((f) => f());
    this.preview.dispose();
  }

  private issues(): ValidationIssue[] {
    return this.def.validate?.(this.params, this.fit) ?? [];
  }

  private blocked(): ValidationIssue | undefined {
    return this.issues().find((i) => i.level === 'error');
  }

  private async build() {
    const block = this.blocked();
    if (block) {
      this.lastError = block.message;
      this.preview.setStatus(`Cannot build yet: ${block.message}`, 'error');
      return;
    }
    const mode = this.mode;
    if (!geometry.cached(this.def, this.params, this.fit, mode)) this.preview.setStatus(this.lastResult ? 'Updating...' : 'Building the 3D preview...');
    try {
      const r = await geometry.build(this.def, this.params, this.fit, mode);
      if (mode !== this.mode) return;
      this.lastResult = r;
      this.lastError = null;
      this.preview.show(r, `${this.def.id}:${mode}`);
      this.updateInfo();
    } catch (e) {
      if (e instanceof StaleError) return;
      this.lastError = (e as Error).message;
      this.preview.setStatus(this.lastError, 'error');
      this.updateInfo();
    }
  }

  private onParam = (key: string, value: ParamValue, live: boolean) => {
    this.params = { ...this.params, [key]: value };
    store.setParams(this.def.id, this.params);
    this.refreshIssues();
    const visible = this.visibleSignature();
    if (visible !== this.visibleKeys) this.renderStep();
    if (live) this.schedule();
    else {
      this.schedule.cancel();
      this.build();
    }
  };

  private visibleSignature() {
    return [...this.def.params, ...(this.def.couponParams ?? [])]
      .filter((p) => isVisible(p, this.params))
      .map((p) => p.key)
      .join(',');
  }

  private setParams(values: Params) {
    this.params = { ...this.params, ...values };
    store.setParams(this.def.id, this.params);
    this.renderStep();
    this.build();
  }

  private setFitStep(s: FitStep) {
    this.fitStep = s;
    store.setFitStep(this.def.id, s);
    this.renderStep();
    this.build();
  }

  private renderStepper() {
    clear(this.stepper);
    const ol = h('ol', null);
    STEPS.forEach((s, i) => {
      const cur = s === this.step;
      ol.appendChild(h('li', { class: cur ? 'current' : STEPS.indexOf(this.step) > i ? 'done' : '' }, h('a', { href: `#/part/${this.def.id}/${s}`, 'aria-current': cur ? 'step' : undefined }, h('span', { class: 'step-num' }, String(i + 1)), h('span', { class: 'step-name' }, STEP_LABEL[s]))));
    });
    this.stepper.appendChild(ol);
  }

  private nav(back: StepName | null, next: StepName | null, nextLabel?: string): HTMLElement {
    return h(
      'div',
      { class: 'step-nav' },
      back ? h('a', { class: 'btn ghost', href: `#/part/${this.def.id}/${back}` }, '← Back') : h('span'),
      next ? h('a', { class: 'btn primary', href: `#/part/${this.def.id}/${next}` }, nextLabel ?? `Next: ${STEP_LABEL[next]} →`) : null,
    );
  }

  private warningsBlock(): HTMLElement | null {
    if (!this.def.warnings.length) return null;
    return h(
      'div',
      { class: 'warnings' },
      this.def.warnings.map((k) => {
        const w = WARNINGS[k];
        return h('div', { class: `warning ${w.level}`, role: w.level === 'danger' ? 'alert' : 'note' }, h('strong', null, w.title), h('p', null, w.body));
      }),
    );
  }

  private notesBlock(): HTMLElement | null {
    const notes = this.def.notes?.(this.params) ?? [];
    if (!notes.length) return null;
    return h('ul', { class: 'notes' }, notes.map((n) => h('li', null, n)));
  }

  private refreshIssues() {
    if (!this.issuesBox) return;
    clear(this.issuesBox);
    for (const i of this.issues()) {
      this.issuesBox.appendChild(
        h('div', { class: `issue ${i.level}`, role: i.level === 'error' ? 'alert' : 'status' }, h('span', null, i.message), i.fix ? h('button', { class: 'btn small', type: 'button', onclick: () => this.setParams(i.fix!.values) }, i.fix.label) : null),
      );
    }
  }

  private fitControl(): HTMLElement {
    const id = `fit-${this.def.id}`;
    const label = h('output', { for: id, class: 'fit-value' }, fitLabel(this.def.fitClass, this.fitStep));
    const range = h('input', { type: 'range', id, min: '-1', max: '1', step: '1', value: String(this.fitStep), list: `${id}-ticks`, 'aria-valuetext': fitLabel(this.def.fitClass, this.fitStep) });
    range.addEventListener('change', () => this.setFitStep(Number(range.value) as FitStep));
    range.addEventListener('input', () => (label.textContent = fitLabel(this.def.fitClass, Number(range.value) as FitStep)));
    const cal = store.getCalibration();
    return h(
      'div',
      { class: 'fit-control' },
      h('label', { for: id, class: 'field-label' }, 'Fit'),
      h('div', { class: 'fit-row' }, h('span', null, 'Tighter'), range, h('span', null, 'Looser')),
      h('datalist', { id: `${id}-ticks` }, h('option', { value: '-1', label: 'Tighter' }), h('option', { value: '0', label: 'Standard' }), h('option', { value: '1', label: 'Looser' })),
      label,
      h('div', { class: 'field-tip' }, 'Each step moves the mating size by 0.1 mm per side. ', cal ? `Your printer calibration is applied (bores ${signed(cal.boreOffset)} mm).` : h('a', { href: '#/calibrate' }, 'Calibrate your printer once for better first fits.')),
    );
  }

  private updateInfo() {
    if (!this.infoBox) return;
    clear(this.infoBox);
    const r = this.lastResult;
    if (!r) {
      if (this.lastError) this.infoBox.appendChild(h('p', { class: 'issue error' }, this.lastError));
      return;
    }
    const w = r.bbox.max[0] - r.bbox.min[0];
    const d = r.bbox.max[1] - r.bbox.min[1];
    const ht = r.bbox.max[2] - r.bbox.min[2];
    const est = estimate(r.volume, r.surfaceArea, this.def.profile.material, infillFraction(this.def.profile.infill));
    this.infoBox.append(
      h('div', { class: 'stat' }, h('span', { class: 'stat-label' }, 'Overall size'), h('span', { class: 'stat-value' }, `${fmtLen(w)} × ${fmtLen(d)} × ${fmtLen(ht)}`)),
      h('div', { class: 'stat' }, h('span', { class: 'stat-label' }, 'Estimate'), h('span', { class: 'stat-value' }, fmtEstimate(est)), h('span', { class: 'stat-note' }, 'Estimate only - Bambu Studio shows the exact time.')),
    );
  }

  renderStep() {
    clear(this.panel);
    this.issuesBox = null;
    this.infoBox = null;
    this.visibleKeys = this.visibleSignature();
    const builders: Record<StepName, () => HTMLElement[]> = {
      identify: () => this.identify(),
      measure: () => this.measure(),
      preview: () => this.previewStep(),
      coupon: () => this.couponStep(),
      export: () => this.exportStep(),
    };
    this.panel.append(...builders[this.step]());
    this.refreshIssues();
    this.updateInfo();
  }

  private title(text: string, sub?: string): HTMLElement[] {
    return [h('h2', { tabindex: '-1' }, `${STEPS.indexOf(this.step) + 1}. ${text}`), sub ? h('p', { class: 'lead' }, sub) : h('span')];
  }

  private proNotice(): HTMLElement | null {
    if (canExport(this.def)) return null;
    return h('div', { class: 'pro-notice' }, h('strong', null, 'Pro part. '), 'You can measure and preview it now. ',
      ...(SHOP_OPEN
        ? ['Printing files for this part come with the one-time Pro pack. ', h('a', { href: '#/pricing' }, 'See pricing'), ' or ', h('a', { href: '#/licence' }, 'enter a key'), '.']
        : ['Printing files for this part will come with the one-time Pro pack, coming soon. ', h('a', { href: '#/' }, 'Browse the free parts'), '.']));
  }

  private identify(): HTMLElement[] {
    const related = (this.def.related ?? []).map((id) => getPart(id)).filter(Boolean) as PartDef[];
    return [
      ...this.title('Is this your part?', this.def.useWhen),
      h('p', null, this.def.identify),
      h('figure', { class: 'diagram-box' }, svgNode(diagramFor(this.def.id)), h('figcaption', null, 'You will measure these on the next step.')),
      this.proNotice(),
      related.length ? h('div', { class: 'related' }, h('span', null, 'Not quite? Try: '), related.map((r) => h('a', { class: 'chip', href: `#/part/${r.id}` }, r.name))) : null,
      this.nav(null, 'measure', 'Yes, this is my part → Measure'),
    ].filter(Boolean) as HTMLElement[];
  }

  private measure(): HTMLElement[] {
    const fields = h('div', { class: 'fields' });
    for (const p of this.def.params) if (isVisible(p, this.params)) fields.appendChild(this.input(p));
    this.issuesBox = h('div', { class: 'issues', 'aria-live': 'polite' });
    const presets = this.def.presets?.length
      ? h('div', { class: 'presets' }, h('span', { class: 'field-label' }, 'Common sizes'), h('div', { class: 'chips' }, this.def.presets.map((pr) => h('button', { type: 'button', class: 'chip', onclick: () => this.setParams(pr.values) }, pr.label))))
      : null;
    return [
      ...this.title('Measure', 'Measure where the letters show. Slide, or type the number.'),
      this.warningsBlock(),
      h('figure', { class: 'diagram-box' }, svgNode(diagramFor(this.def.id))),
      presets,
      fields,
      this.issuesBox,
      this.def.noCalipers ? h('details', { class: 'no-calipers' }, h('summary', null, 'No calipers?'), h('p', null, this.def.noCalipers)) : null,
      this.notesBlock(),
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn ghost', onclick: () => this.setParams(defaults(this.def)) }, 'Reset to standard size')),
      this.nav('identify', 'preview'),
    ].filter(Boolean) as HTMLElement[];
  }

  private input(p: ParamDef): HTMLElement {
    return paramInput(p, this.params[p.key], this.onParam);
  }

  private previewStep(): HTMLElement[] {
    this.infoBox = h('div', { class: 'stats' });
    return [
      ...this.title('Preview', 'Drag to turn it, scroll or pinch to zoom. What you see is exactly the file you will download.'),
      this.infoBox,
      this.fitControl(),
      h('p', { class: 'muted' }, `Printed ${this.def.profile.orientation.toLowerCase()}. The file is already the right way up for Bambu Studio.`),
      this.notesBlock(),
      h('p', null, h('a', { href: `#/part/${this.def.id}/measure` }, 'Change the measurements')),
      this.nav('measure', 'coupon'),
    ].filter(Boolean) as HTMLElement[];
  }

  private couponStep(): HTMLElement[] {
    this.infoBox = h('div', { class: 'stats' });
    const extra = h('div', { class: 'fields' });
    for (const p of this.def.couponParams ?? []) extra.appendChild(this.input(p));
    const cal = store.getCalibration();
    let calCard: HTMLElement | null = null;
    if (cal) calCard = h('div', { class: 'card subtle' }, `Printer calibrated: bores ${signed(cal.boreOffset)} mm, pegs ${signed(cal.pegOffset)} mm. `, h('a', { href: '#/calibrate' }, 'Change'));
    else if (!store.getCalibrationOffered()) {
      store.setCalibrationOffered();
      calCard = h('div', { class: 'card callout' }, h('strong', null, 'One-time tip: calibrate your printer. '), 'A small plate with numbered holes and pegs teaches the app how your printer prints holes. Every part fits better afterwards. ', h('a', { class: 'btn small', href: '#/calibrate' }, 'Calibrate (about 10 minutes)'));
    } else calCard = h('p', { class: 'muted' }, h('a', { href: '#/calibrate' }, 'Calibrate your printer'), ' for better first fits.');
    const tune = h(
      'div',
      { class: 'tune' },
      h('span', { class: 'field-label' }, 'Tried the coupon?'),
      h('div', { class: 'chips' },
        h('button', { type: 'button', class: 'chip', disabled: this.fitStep >= 1, onclick: () => this.setFitStep(Math.min(1, this.fitStep + 1) as FitStep) }, 'Too tight → make it looser'),
        h('button', { type: 'button', class: 'chip', disabled: this.fitStep <= -1, onclick: () => this.setFitStep(Math.max(-1, this.fitStep - 1) as FitStep) }, 'Too loose → make it tighter'),
        h('a', { class: 'chip good', href: `#/part/${this.def.id}/export` }, 'It fits → Export'),
      ),
    );
    return [
      ...this.title('Fit-test coupon', 'Print this first. It takes minutes and tells you if the fit is right.'),
      h('p', null, this.def.coupon),
      extra.childNodes.length ? extra : null,
      this.infoBox,
      this.fitControl(),
      this.downloadButtons('coupon'),
      tune,
      calCard,
      h('p', { class: 'muted' }, 'Optional - you can skip straight to Export.'),
      this.nav('preview', 'export'),
    ].filter(Boolean) as HTMLElement[];
  }

  private downloadButtons(mode: GeometryMode): HTMLElement {
    const allowed = canExport(this.def);
    const wrap = h('div', { class: 'downloads' });
    const status = h('div', { class: 'field-msg show', role: 'status', 'aria-live': 'polite' });
    const go = async (kind: '3mf' | 'stl') => {
      if (!allowed) return;
      const block = this.blocked();
      if (block) {
        status.textContent = `Fix this first: ${block.message}`;
        return;
      }
      status.textContent = 'Preparing your file...';
      try {
        const r = geometry.cached(this.def, this.params, this.fit, mode) ?? (await geometry.build(this.def, this.params, this.fit, mode));
        if (kind === '3mf') download(make3mf(this.def, this.params, this.fit, mode, r.bodies));
        else for (const f of makeStls(this.def, this.params, mode, r.bodies)) download(f);
        status.textContent = 'Downloaded. Open it in Bambu Studio (File → Import, or drag it in).';
      } catch (e) {
        status.textContent = e instanceof StaleError ? 'Please try again.' : (e as Error).message;
      }
    };
    const label = mode === 'coupon' ? 'coupon ' : '';
    wrap.append(
      h('button', { type: 'button', class: 'btn primary big', disabled: !allowed, onclick: () => go('3mf') }, `Download ${label}3MF`, h('span', { class: 'btn-sub' }, 'for Bambu Studio')),
      h('button', { type: 'button', class: 'btn secondary', disabled: !allowed, onclick: () => go('stl') }, `Download ${label}STL`),
      status,
    );
    if (!allowed) status.textContent = 'Downloads for this part need the Pro pack.';
    else status.textContent = '';
    return wrap;
  }

  private exportStep(): HTMLElement[] {
    this.infoBox = h('div', { class: 'stats' });
    const pr = this.def.profile;
    const rows: [string, string][] = [
      ['Material', pr.material + (pr.materialNote ? ` - ${pr.materialNote}` : '')],
      ['Layer height', `${pr.layerHeight} mm`],
      ['Walls', String(pr.walls)],
      ['Infill', pr.infill],
      ['Supports', pr.supports],
      ['Orientation', `${pr.orientation}. Already oriented in the file.`],
      ['Fit', fitLabel(this.def.fitClass, this.fitStep)],
    ];
    return [
      ...this.title('Export', 'Download the file and open it in Bambu Studio.'),
      this.proNotice(),
      this.downloadButtons('full'),
      h('p', { class: 'privacy' }, PRIVACY_LINE, ' No email, no account, no watermark.'),
      this.warningsBlock(),
      h('table', { class: 'settings' }, h('caption', null, 'Recommended print settings (also saved inside the 3MF)'), h('tbody', null, rows.map(([k, v]) => h('tr', null, h('th', { scope: 'row' }, k), h('td', null, v))))),
      this.infoBox,
      this.def.quantityNote ? h('p', { class: 'muted' }, this.def.quantityNote) : null,
      this.notesBlock(),
      this.nav('coupon', null),
    ].filter(Boolean) as HTMLElement[];
  }
}

function signed(v: number) {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}`;
}
