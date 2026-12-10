/** Paints the filled part of every range slider (WebKit/Blink need a CSS variable for it). */
export function paintRange(el: HTMLInputElement) {
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  const pct = max > min ? ((Number(el.value) - min) / (max - min)) * 100 : 0;
  el.style.setProperty('--fill', `${Math.min(100, Math.max(0, pct))}%`);
}

export function installRangeFill(root: HTMLElement) {
  const paintAll = (n: ParentNode) => n.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(paintRange);
  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t?.type === 'range') paintRange(t);
  });
  const rangeObserver = new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => n instanceof HTMLElement && (n.matches('input[type="range"]') ? paintRange(n as HTMLInputElement) : paintAll(n)));
  });
  rangeObserver.observe(root, { childList: true, subtree: true });
  paintAll(root);
}
