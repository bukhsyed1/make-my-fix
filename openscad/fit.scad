// Make My Fix - shared fit system (Section 9). Same numbers as src/core/constants.ts + fit.ts.
// All units mm. Open the part files, not this one.

HOLE_COMPENSATION = 0.2;          // holes print 0.1-0.3 mm undersize
FIT_STEP_MM = 0.1;                // one fit-slider step, per side
function clearance(cls) =
  cls == "press" ? 0.05 : cls == "snug" ? 0.10 : cls == "sliding" ? 0.15 :
  cls == "rotating" ? 0.25 : 0.35;  // loose

// fit_step: -1 tighter, 0 standard, +1 looser.  bore_offset / peg_offset: from the calibration plate.
function fit_per_side(cls, fit_step) = clearance(cls) + fit_step * FIT_STEP_MM;
function fit_bore(nominal, cls, fit_step = 0, bore_offset = 0) =
  nominal + HOLE_COMPENSATION + bore_offset + 2 * fit_per_side(cls, fit_step);
function fit_peg(nominal, cls, fit_step = 0, peg_offset = 0) =
  nominal + peg_offset - 2 * fit_per_side(cls, fit_step);
function fit_hole(nominal, bore_offset = 0) = nominal + HOLE_COMPENSATION + bore_offset;

// Cylinder with a bottom chamfer cb and top chamfer ct (stops elephant's foot, looks finished).
module chamfer_cyl(r, h, cb, ct) {
  rotate_extrude() polygon([[0, 0], [r - cb, 0], [r, cb], [r, h - ct], [r - ct, h], [0, h]]);
}

$fn = 96;
