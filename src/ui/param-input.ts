import type { ChoiceParam, NumberParam, ParamDef, ParamValue, ToggleParam } from '../core/types';
import { canUseParamValue } from '../licence/entitlement';
import { clampParam } from '../parts/index';
import { h } from './dom';
import { paintRange } from './range-fill';
import { currentUnits, displayDecimals, fromDisplay, toDisplay, unitLabel } from './units';

export type OnChange = (key: string, value: ParamValue, live: boolean) => void;

let uid = 0;

/** Slider plus a numeric field for every measurement: usable by touch and by typing. */
function numberInput(p: NumberParam, value: number, onChange: OnChange): HTMLElement {
  const id = `prm-${p.key}-${++uid}`;
  const isLen = p.unit === 'mm' || p.unit === undefined;
  const dec = isLen ? displayDecimals(p.step) : 0;
  const show = (mm: number) => (isLen ? toDisplay(mm) : mm).toFixed(dec);
  const msg = h('div', { class: 'field-msg', role: 'status', 'aria-live': 'polite' });
  const range = h('input', { type: 'range', id: `${id}-r`, min: String(p.min), max: String(p.max), step: String(p.step), value: String(value), 'aria-label': `${p.label} slider` });
  const box = h('input', { type: 'number', id, inputmode: 'decimal', value: show(value), step: isLen && currentUnits() === 'in' ? '0.001' : String(p.step), 'aria-describedby': `${id}-tip ${id}-range` });
  const setMsg = (t: string) => {
    msg.textContent = t;
    msg.classList.toggle('show', !!t);
  };
  range.addEventListener('input', () => {
    const v = clampParam(p, Number(range.value));
    box.value = show(v);
    setMsg('');
    onChange(p.key, v, true);
  });
  range.addEventListener('change', () => onChange(p.key, clampParam(p, Number(range.value)), false));
  const commit = (final: boolean) => {
    const raw = box.value.trim();
    if (raw === '') {
      if (final) {
        box.value = show(Number(range.value));
        setMsg('');
      }
      return;
    }
    const typed = Number(raw.replace(',', '.'));
    if (!Number.isFinite(typed)) {
      setMsg('Please type a number.');
      return;
    }
    const mm = isLen ? fromDisplay(typed) : typed;
    const v = clampParam(p, mm);
    const lo = show(p.min);
    const hi = show(p.max);
    const u = isLen ? ` ${unitLabel()}` : '';
    if (mm < p.min - 1e-9 || mm > p.max + 1e-9) {
      if (!final) {
        setMsg(`Allowed: ${lo} to ${hi}${u}.`);
        return;
      }
      setMsg(`${typed}${u} is outside ${lo} - ${hi}${u}, so it was set to ${show(v)}${u}.`);
      box.value = show(v);
    } else if (final) {
      setMsg('');
      if (Math.abs(v - mm) > 1e-6) box.value = show(v);
    } else setMsg('');
    range.value = String(v);
    paintRange(range);
    onChange(p.key, v, !final);
  };
  box.addEventListener('input', () => commit(false));
  box.addEventListener('change', () => commit(true));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit(true);
  });
  const unitTxt = isLen ? unitLabel() : p.unit === 'count' ? '' : p.unit === 'deg' ? '°' : '';
  return h(
    'div',
    { class: 'field field-number', 'data-key': p.key },
    h('label', { for: id, class: 'field-label' }, p.letter ? h('span', { class: 'letter', 'aria-hidden': 'true' }, p.letter) : null, p.label, p.letter ? h('span', { class: 'sr-only' }, ` (measurement ${p.letter} on the diagram)`) : null),
    h('div', { class: 'field-row' }, range, h('div', { class: 'num-wrap' }, box, unitTxt ? h('span', { class: 'unit' }, unitTxt) : null)),
    h('div', { class: 'field-range', id: `${id}-range` }, `${show(p.min)} - ${show(p.max)}${isLen ? ` ${unitLabel()}` : ''}`),
    p.tip ? h('div', { class: 'field-tip', id: `${id}-tip` }, p.tip) : h('span', { id: `${id}-tip` }),
    msg,
  );
}

function choiceInput(p: ChoiceParam, value: string, onChange: OnChange): HTMLElement {
  const name = `prm-${p.key}-${++uid}`;
  return h(
    'fieldset',
    { class: 'field field-choice', 'data-key': p.key },
    h('legend', { class: 'field-label' }, p.label),
    h(
      'div',
      { class: 'segmented' },
      p.options.map((o) => {
        const allowed = canUseParamValue(p, o.value);
        const input = h('input', { type: 'radio', name, value: o.value, checked: o.value === value, disabled: !allowed, onchange: () => onChange(p.key, o.value, false) });
        return h('label', { class: `seg${allowed ? '' : ' locked'}` }, input, h('span', null, o.label, allowed ? null : h('span', { class: 'badge pro' }, 'Pro')));
      }),
    ),
    p.tip ? h('div', { class: 'field-tip' }, p.tip) : null,
  );
}

function toggleInput(p: ToggleParam, value: boolean, onChange: OnChange): HTMLElement {
  const id = `prm-${p.key}-${++uid}`;
  return h(
    'div',
    { class: 'field field-toggle', 'data-key': p.key },
    h('label', { class: 'switch', for: id }, h('input', { type: 'checkbox', id, role: 'switch', checked: value, onchange: (e: Event) => onChange(p.key, (e.target as HTMLInputElement).checked, false) }), h('span', { class: 'switch-ui', 'aria-hidden': 'true' }), h('span', null, p.label)),
    p.tip ? h('div', { class: 'field-tip' }, p.tip) : null,
  );
}

export function paramInput(p: ParamDef, value: ParamValue, onChange: OnChange): HTMLElement {
  if (p.kind === 'number') return numberInput(p, Number(value), onChange);
  if (p.kind === 'choice') return choiceInput(p, String(value), onChange);
  return toggleInput(p, value === true, onChange);
}
