/**
 * Small SVG kit for measurement diagrams. Every diagram is 360 x 220, themed with CSS classes
 * (dg-part, dg-line, dg-dim, dg-badge, dg-cal, dg-hidden, dg-text) so it works in light and dark.
 */
export const W = 360;
export const H = 220;

export function svg(title: string, body: string): string {
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">
<defs><marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="dg-arrowhead"/></marker></defs>
${body}</svg>`;
}

export function badge(x: number, y: number, letter: string): string {
  return `<g class="dg-badge" data-letter="${letter}"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4}" text-anchor="middle">${letter}</text></g>`;
}

/** Horizontal dimension from x1 to x2 at height y; extension lines drop to yFrom. */
export function dimH(x1: number, x2: number, y: number, letter: string, yFrom?: number): string {
  const ext = yFrom === undefined ? '' : `<line class="dg-ext" x1="${x1}" y1="${yFrom}" x2="${x1}" y2="${y}"/><line class="dg-ext" x1="${x2}" y1="${yFrom}" x2="${x2}" y2="${y}"/>`;
  return `<g data-dim="${letter}">${ext}<line class="dg-dim" x1="${x1 + 1}" y1="${y}" x2="${x2 - 1}" y2="${y}" marker-start="url(#dg-arrow)" marker-end="url(#dg-arrow)"/>${badge((x1 + x2) / 2, y, letter)}</g>`;
}

/** Vertical dimension from y1 to y2 at x; extension lines reach across to xFrom. */
export function dimV(y1: number, y2: number, x: number, letter: string, xFrom?: number): string {
  const ext = xFrom === undefined ? '' : `<line class="dg-ext" x1="${xFrom}" y1="${y1}" x2="${x}" y2="${y1}"/><line class="dg-ext" x1="${xFrom}" y1="${y2}" x2="${x}" y2="${y2}"/>`;
  return `<g data-dim="${letter}">${ext}<line class="dg-dim" x1="${x}" y1="${y1 + 1}" x2="${x}" y2="${y2 - 1}" marker-start="url(#dg-arrow)" marker-end="url(#dg-arrow)"/>${badge(x, (y1 + y2) / 2, letter)}</g>`;
}

/** Calipers: jaws touching the part at x1 and x2 (horizontal reading), beam above at yBeam, jaw tips at yTip. */
export function cal(x1: number, x2: number, yTip: number, yBeam: number): string {
  const l = Math.min(x1, x2) - 22;
  const r = Math.max(x1, x2) + 40;
  return `<g class="dg-cal" aria-hidden="true">
<rect x="${l}" y="${yBeam - 6}" width="${r - l}" height="8" rx="2"/>
<path d="M${x1 - 5},${yBeam + 2} L${x1},${yBeam + 2} L${x1},${yTip} L${x1 - 5},${yTip - 8} Z"/>
<path d="M${x2 + 5},${yBeam + 2} L${x2},${yBeam + 2} L${x2},${yTip} L${x2 + 5},${yTip - 8} Z"/>
<rect x="${x2 - 2}" y="${yBeam - 10}" width="34" height="16" rx="3"/>
</g>`;
}

/** Vertical calipers: jaws at y1 and y2 (reading a height), beam at xBeam, tips at xTip. */
export function calV(y1: number, y2: number, xTip: number, xBeam: number): string {
  const t = Math.min(y1, y2) - 22;
  const b = Math.max(y1, y2) + 30;
  return `<g class="dg-cal" aria-hidden="true">
<rect x="${xBeam - 2}" y="${t}" width="8" height="${b - t}" rx="2"/>
<path d="M${xBeam - 2},${y1 - 5} L${xBeam - 2},${y1} L${xTip},${y1} L${xTip + 8},${y1 - 5} Z"/>
<path d="M${xBeam - 2},${y2 + 5} L${xBeam - 2},${y2} L${xTip},${y2} L${xTip + 8},${y2 + 5} Z"/>
</g>`;
}

export function text(x: number, y: number, s: string, anchor: 'start' | 'middle' | 'end' = 'middle'): string {
  return `<text class="dg-text" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
}

export const part = (d: string) => `<path class="dg-part" d="${d}"/>`;
export const rect = (x: number, y: number, w: number, h: number, rx = 0, cls = 'dg-part') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
export const circle = (cx: number, cy: number, r: number, cls = 'dg-part') => `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}"/>`;
export const line = (x1: number, y1: number, x2: number, y2: number, cls = 'dg-line') => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
export const hidden = (d: string) => `<path class="dg-hidden" d="${d}"/>`;
