import { CLEARANCE, FIT_STEP_MM, HOLE_COMPENSATION, FIT_CLASS_LABEL, FIT_STEP_LABEL, type FitClass, type FitStep } from './constants';

/**
 * The fit system (Section 9). Every mating dimension goes through here.
 *
 *  - Internal features (bores, sockets, slots, clip gaps):
 *      size = nominal + HOLE_COMPENSATION(0.2) + calibration.bore + 2 x (class clearance + step x 0.1)
 *    "Bore = shaft + 0.2 mm as the starting point, then the fit class and fit slider adjust from there."
 *  - External features (pins, pegs, stems, covers that go into an opening):
 *      size = nominal + calibration.peg - 2 x (class clearance + step x 0.1)
 *  - Plain holes with a given size (screw clearance holes): nominal + 0.2 + calibration.bore
 */
export interface FitSettings {
  step: FitStep;
  /** Per-printer bore offset (diameter, mm) from the calibration coupon. 0 = uncalibrated. */
  boreOffset: number;
  /** Per-printer peg offset (diameter, mm) from the calibration coupon. */
  pegOffset: number;
}

export const DEFAULT_FIT: FitSettings = { step: 0, boreOffset: 0, pegOffset: 0 };

export function clearancePerSide(cls: FitClass, step: FitStep): number {
  return CLEARANCE[cls] + step * FIT_STEP_MM;
}

export class Fit {
  constructor(readonly settings: FitSettings, readonly defaultClass: FitClass) {}

  perSide(cls: FitClass = this.defaultClass): number {
    return clearancePerSide(cls, this.settings.step);
  }
  /** Diameter / width of an internal feature that receives a part of `nominal` size. */
  bore(nominal: number, cls: FitClass = this.defaultClass): number {
    return nominal + HOLE_COMPENSATION + this.settings.boreOffset + 2 * this.perSide(cls);
  }
  /** How much an internal feature grows over nominal (diameter). */
  boreDelta(cls: FitClass = this.defaultClass): number {
    return this.bore(0, cls);
  }
  /** External feature that goes into an opening of `nominal` size. */
  peg(nominal: number, cls: FitClass = this.defaultClass): number {
    return nominal + this.settings.pegOffset - 2 * this.perSide(cls);
  }
  /** A plain hole of a stated size (e.g. a screw clearance hole). */
  hole(nominal: number): number {
    return nominal + HOLE_COMPENSATION + this.settings.boreOffset;
  }
}

/** UI text: "Standard (+0.25 mm rotating clearance)". */
export function fitLabel(cls: FitClass, step: FitStep): string {
  const c = clearancePerSide(cls, step);
  const sign = c >= 0 ? '+' : '';
  return `${FIT_STEP_LABEL[String(step)]} (${sign}${c.toFixed(2)} mm ${FIT_CLASS_LABEL[cls]} clearance per side)`;
}
