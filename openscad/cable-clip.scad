// Make My Fix - cable clip. Printed base down (as modelled). PETG, no supports. Cable runs along Y.
include <fit.scad>

/* [Measurements] */
cable_dia   = 6;      // A
base_width  = 16;     // B
screw_mount = true;   // false = flat base for adhesive tape
/* [Fit] */
fit_step    = 0;      // [-1:1:1]
bore_offset = 0;
/* [Output] */
coupon      = false;  // true = 5 mm slice of the ring on a small base

ri  = fit_bore(cable_dia, "snug", fit_step, bore_offset) / 2;
w   = max(1.6 + 0.2, cable_dia * 0.12 + 1.2);
ro  = ri + w;
tb  = 2.4;
cy  = tb + ri;
gap = max(1.2, cable_dia * 0.72);
depth = coupon ? 5 : 8;

module ring_profile() {
  difference() {
    union() {
      translate([0, cy]) difference() { circle(ro); circle(ri); }
      difference() {
        translate([-ro * 0.75, tb - 0.5]) square([ro * 1.5, cy - ri * 0.6 - tb + 0.5]);
        translate([0, cy]) circle(ri);
      }
    }
    // opening with a flared lead-in
    polygon([[-gap / 2, cy + ri * 0.45], [gap / 2, cy + ri * 0.45],
             [gap / 2 + w * 0.9, cy + ro + 0.5], [-gap / 2 - w * 0.9, cy + ro + 0.5]]);
  }
}

module ring() {
  intersection() {
    translate([0, depth / 2, 0]) rotate([90, 0, 0]) linear_extrude(depth) ring_profile();
    translate([-100, -100, 0]) cube(200);
  }
}

module base() {
  if (coupon) translate([-ro - 1, -depth / 2, 0]) cube([2 * ro + 2, depth, tb]);
  else {
    bw = max(base_width, 2 * ro + 2);
    if (screw_mount) {
      tab = 10; hx = bw / 2 + tab / 2; hr = fit_hole(4.2, bore_offset) / 2;
      difference() {
        translate([-bw / 2, -depth / 2, 0]) cube([bw + tab, depth, tb]);
        translate([hx, 0, -1]) cylinder(r = hr, h = tb + 2);
        translate([hx, 0, tb - 0.79]) cylinder(r1 = hr, r2 = hr + 0.8, h = 0.8);
      }
    } else {
      d = max(bw, depth);
      linear_extrude(tb) offset(r = 1.5) square([bw - 3, d - 3], center = true);
    }
  }
}

union() { base(); ring(); }
