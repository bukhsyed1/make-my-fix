import { boreSlice, splineBore } from './common';
import { addGrub, grubRadiusNeeded } from './knob-round-grub';
import type { M } from './kernel';
import { bool, num, type GeoFn } from './types';

export const CRANK_ARM_T = 5;
export const CRANK_KNOB_R = 7;
export const CRANK_PIN = 5;

/**
 * 31. Casement window crank handle. Printed with the outside face on the bed: arm flat on the bed,
 * hub standing up, toothed socket opening upward (blind, 2 mm floor). The spinner knob is a second
 * body with a pin that presses into the arm's tip hole (so nothing overhangs).
 * Optional M3 grub screw pointing away from the arm. Coupon: a ring with the toothed socket.
 */
export const windowCrank: GeoFn = ({ g, fit, p, mode }) => {
  const bore = splineBore(g, fit, num(p, 'shaftDia'), num(p, 'teeth'));
  if (mode === 'coupon') return [{ name: 'coupon', m: boreSlice(g, bore) }];

  const grub = bool(p, 'setScrew');
  const Hh = num(p, 'hubHeight');
  const L = num(p, 'armLength');
  const Rh = Math.max(bore.r + 3.2, grub ? grubRadiusNeeded(bore.r) : 0);
  const rt = CRANK_KNOB_R - 1;
  const faceT = 2;

  const arm = g.extrude(g.CrossSection.hull([g.circle(Rh), g.circle(rt).translate([L, 0])]), CRANK_ARM_T);
  const hub = g.chamferCyl(Rh, Hh, 0.6, 0.8);
  let body: M = arm.add(hub);
  body = body.subtract(g.extrude(bore.cs, Hh, faceT));
  body = body.subtract(g.cyl(bore.r - 0.05, 0.8, Hh - 0.6, bore.r + 0.75)); // lead-in
  if (grub) {
    const zHole = faceT + (Hh - faceT) * 0.55;
    // grub points to -X (away from the arm): rotate, add, rotate back
    body = addGrub(g, body.rotate([0, 0, 180]), bore, Rh, zHole, Hh, true).rotate([0, 0, 180]);
  }
  const holeD = fit.hole(CRANK_PIN);
  body = body.subtract(g.cyl(holeD / 2, CRANK_ARM_T + 2, -1).translate([L, 0, 0]));

  // spinner knob: chamfered cylinder with a press-fit pin on top
  const pinD = fit.peg(holeD, 'press');
  const knobH = 20;
  const knob = g
    .chamferCyl(CRANK_KNOB_R, knobH, 0.8, 1.2)
    .add(g.cyl(pinD / 2, CRANK_ARM_T - 0.4, knobH - 0.01, pinD / 2 - 0.3))
    .translate([L, -(Rh + CRANK_KNOB_R + 6), 0]);
  return [
    { name: 'crank', m: body },
    { name: 'knob', m: knob },
  ];
};
