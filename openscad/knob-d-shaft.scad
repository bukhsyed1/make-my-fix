// Make My Fix - D-shaft knob. Printed face down (as modelled), PLA, no supports.
// NOT for stoves, ovens, grills or heaters.
include <fit.scad>

/* [Measurements] */
shaft_dia   = 6;     // A: across the round part of the metal shaft
flat_across = 4.5;   // B: from the flat face to the round side opposite
knob_dia    = 24;    // C
knob_height = 15;    // D
/* [Fit] */
fit_step    = 0;     // [-1:1:1]  -1 tighter, +1 looser
bore_offset = 0;     // from the calibration plate
/* [Output] */
coupon      = false; // true = 6 mm bore slice to test the fit first

bore_d  = fit_bore(shaft_dia, "rotating", fit_step, bore_offset);
delta   = bore_d - shaft_dia;
across  = min(max(flat_across + delta, bore_d * 0.5), bore_d - 0.2);
face_t  = 2;

module d_profile() {
  intersection() {
    circle(d = bore_d);
    translate([-bore_d / 2 - 1, -bore_d / 2 - 1]) square([across + 1, bore_d + 2]);
  }
}

module knob() {
  R = max(knob_dia / 2, bore_d / 2 + 1.6 + 0.8);
  n = max(12, round(2 * PI * R / 3.4));
  difference() {
    // body with small chamfers
    chamfer_cyl(R, knob_height, 0.6, min(1.2, knob_height * 0.08));
    // grip grooves
    for (i = [0 : n - 1]) rotate(i * 360 / n + 180 / n)
      translate([R + 0.3, 0, 1.2]) cylinder(r = 0.75, h = knob_height, $fn = 16);
    // D bore from the back, plus a lead-in cone
    translate([0, 0, face_t]) linear_extrude(knob_height) d_profile();
    translate([0, 0, knob_height - 0.6]) cylinder(r1 = bore_d / 2 - 0.05, r2 = bore_d / 2 + 0.75, h = 0.8);
    // pointer groove on the front face (which is on the bed)
    x0 = bore_d / 2 + 1.2; x1 = R - 1.4;
    if (x1 > x0 + 2) translate([x0, -0.6, -1]) cube([x1 - x0, 1.2, 1.6]);
  }
}

module bore_slice() {
  Ro = max(bore_d / 2 + 2.4, 5);
  difference() {
    cylinder(r = Ro, h = 6);
    translate([0, 0, -1]) linear_extrude(8) d_profile();
  }
}

if (coupon) bore_slice(); else knob();
echo(str("D bore ", bore_d, " mm, flat ", across, " mm"));
