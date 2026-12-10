// Make My Fix - fridge / appliance levelling foot. Printed sole down (as modelled), PETG (ASA in a hot
// garage), 4 walls, 25% infill, no supports. Real ISO-profile metric thread, or a ribbed push-in stem.
include <fit.scad>

/* [Measurements] */
stem_dia    = 8;     // A: across the threads (or the hole in the fridge frame)
stem_length = 18;    // B
pad_dia     = 38;    // C
pad_height  = 10;    // D
/* [Options] */
ribbed      = false; // true = ribbed push-in stem instead of a real thread
pitch       = 0;     // 0 = metric coarse for this size, or 1, 1.25, 1.5, 1.75
/* [Fit] */
fit_step    = 0;     // [-1:1:1]
peg_offset  = 0;
/* [Output] */
coupon      = false; // true = 10 mm of stem on a small disc

function coarse_pitch(d) = d < 7 ? 1.0 : d < 9 ? 1.25 : d < 11 ? 1.5 : 1.75;
P     = pitch > 0 ? pitch : coarse_pitch(stem_dia);
major = fit_peg(stem_dia, "sliding", fit_step, peg_offset);

// ISO-like thread: a twisted extrusion of an r(theta) cross-section (same method as the app).
module thread(len) {
  rMaj = major / 2; th = 0.6134 * P; rMin = rMaj - th;
  crest = 1 / 8; root = 1 / 4; flank = (1 - crest - root) / 2;
  function R(u) = u < crest ? rMaj
                : u < crest + flank ? rMaj - th * (u - crest) / flank
                : u < crest + flank + root ? rMin
                : rMin + th * (u - crest - flank - root) / flank;
  N = 96; turns = len / P;
  tipR = rMin - 0.2;
  intersection() {
    linear_extrude(height = len, twist = -360 * turns, slices = ceil(turns * 24))
      polygon([for (i = [0 : N - 1]) let(a = 360 * i / N, r = R(i / N)) [r * cos(a), r * sin(a)]]);
    cylinder(r1 = tipR + len, r2 = tipR, h = len);   // 45-degree lead-in at the tip
  }
}
// note: OpenSCAD's twist is clockwise for positive values, so -360*turns gives a right-hand thread.

module ribbed_stem(len) {
  ro = major / 2; rc = ro - 0.45;
  function rings(z) = z + P < len - 1.2 ? concat([[ro, z + 0.45], [ro, z + 0.65], [rc, z + P]], rings(z + P)) : [];
  rotate_extrude() polygon(concat([[0, 0], [rc, 0], [rc, 0.6]], rings(0.6), [[rc, len - 0.6], [rc - 0.6, len], [0, len]]));
}

module stem(len) { if (ribbed) ribbed_stem(len); else thread(len); }

if (coupon) {
  chamfer_cyl(stem_dia / 2 + 5, 2, 0.4, 0.4);
  translate([0, 0, 1.99]) stem(min(stem_length, 10));
} else {
  chamfer_cyl(pad_dia / 2, pad_height, 0.6, min(1.2, pad_height * 0.2));
  translate([0, 0, pad_height - 0.01]) cylinder(r1 = stem_dia / 2 + 1.5, r2 = stem_dia / 2 * 0.9, h = 1);
  translate([0, 0, pad_height - 0.01]) stem(stem_length);
}
echo(str(ribbed ? "Ribbed stem " : "Thread M", stem_dia, " x ", P, " - printed major diameter ", major, " mm"));
