// Make My Fix - shelf pin. Printed on its side (as modelled) so the shelf load runs along the layers.
// PETG, 100% infill, no supports.
include <fit.scad>

/* [Measurements] */
pin_dia     = 5;     // A: the hole in the cupboard side
pin_length  = 12;    // B: how deep the hole is
rest_length = 14;    // C: how far the shelf sits on the pin
spoon       = false; // lip at the end of the rest
/* [Fit] */
fit_step    = 0;     // [-1:1:1]
peg_offset  = 0;     // from the calibration plate
/* [Output] */
coupon      = false; // true = 8 mm stub only

dp  = fit_peg(pin_dia, "sliding", fit_step, peg_offset);
rp  = dp / 2;
cut = 0.12 * dp;                 // small flat so the round pin lies on the bed
h   = dp - cut;
len = coupon ? min(pin_length, 8) : pin_length;

module pin() {
  c = min(0.5, rp * 0.3);
  translate([0, 0, rp - cut]) rotate([0, 90, 0]) {
    translate([0, 0, -0.01]) cylinder(r = rp, h = len - c + 0.01);
    translate([0, 0, len - c - 0.01]) cylinder(r1 = rp, r2 = rp - c, h = c);
  }
}

module rest() {
  L = rest_length;
  pts = coupon ? [[-3, -rp - 2], [0, -rp - 2], [0, rp], [-3, rp]]
       : spoon ? [[0, -rp - 2], [0, rp], [-L + 2, rp], [-L + 2, rp + 1.2], [-L, rp + 1.2], [-L, rp - 2.2], [-L + 2, -rp + 0.2]]
               : [[0, -rp - 2], [0, rp], [-L, rp], [-L, rp - 2.6], [-L + 3, -rp - 2]];
  linear_extrude(h) polygon(pts);
}

intersection() {
  union() { rest(); pin(); }
  translate([-100, -100, 0]) cube([200, 200, h]);
}
echo(str("Pin diameter ", dp, " mm"));
