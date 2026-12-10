16
=== PAGE 1 ===
 C O M P L E T E  B U I L D  S P E C I F I C AT I O N  -  H A N D  T H I S  W H O L E  D O C U M E N T  T O  C L A U D E
Make My Fix
Claude Build Spec
A measure-to-fit repair and replacement parts web app for Bambu Lab 3D printer
owners. Pick a common part, enter 2 to 4 measurements, preview it live, print a fit-test
coupon, then export a ready-to-print STL / 3MF file for Bambu Studio.
How to use this document: Paste the entire spec into Claude (Claude Code or Claude.ai) as the
build brief, or save it as SPEC.md  in the project root and tell Claude: "Build exactly what is in
SPEC.md. Start with Phase 1 in Section 14." Appendix A is a short starter prompt that does this for
you. Nothing in this spec is optional decoration - tolerances, safety warnings, the fit-test coupon, and
the no-server / no-AI rules are product requirements.
What Claude is building
Product: Make My Fix - a static, client-side-only web app, later listed in Bambu Lab MakerLab as a
partner app.
Users: Non-technical printer owners with a broken household part. No CAD skills assumed. Plug and
play, not AutoCAD.
Library: 24 parts at launch (Sections 6-7): a 12-part starter set built first, then 12 expansion parts,
growing toward 20-30.
Core loop per part: Identify - Measure (with diagram) - Preview - Fit-test coupon - Export.
Hard constraints: No AI in the app. No AI API keys. No server, database, accounts, or uploads.
Measurements never leave the browser. Running cost is a domain only, about $10-20 per year.
Document map
Sections What they decide
1-3 Product, non-negotiables, and the 5-step wizard every part follows
4-5 Tech stack, architecture, project structure, and the part data model
6-8 All 24 parts with parameters, defaults and ranges, plus two worked examples
9-11 Fit and tolerances, materials and safety, STL / 3MF export for Bambu Studio
12-14 Pricing, the MakerLab route, the 12-week plan, and acceptance tests
Appendices Copy-paste starter prompt for Claude, and every numeric constant in one table
Version 1.0 - December 2026. Units are millimetres everywhere unless a row says otherwise. Prices are USD.
Make My Fix - Claude Build Spec 1
=== PAGE 2 ===
 1. The product in one page
Things break at home - a fridge foot snaps, a knob cracks, a shelf pin vanishes - and the replacement is
either unavailable, sold only as an expensive assembly, or a generic part that almost fits. Make My Fix
closes that gap for people who already own a Bambu Lab printer: they measure the broken part (or the
place it attaches) with a ruler or cheap calipers, type in a few numbers, and get a printable file sized to their
exact part.
The promise, in the user's words
"I have a Samsung fridge and I broke the foot of it. I measure the broken foot or the spot where it
attaches, put those few numbers into the tool, and it builds a replacement part sized to fit."
That sentence is the product test. Every screen, part, and default must make it true for a first-time user in
under five minutes, with no tutorial video and no CAD vocabulary.
Design principles
1. Templates, not modelling. The user picks a known shape and nudges it. They never draw, sketch,
extrude, or boolean anything.
2. 2 to 4 measurements per part. If a part seems to need a fifth, split it into variants or use a sensible
derived value. Sliders plus a numeric box for each measurement.
3. Plain language. "How wide is the flat side?" not "D-cut depth". Diagrams label the exact place to
measure, with the calipers shown on the part.
4. Fit before filament. Every part offers a small fit-test coupon first - only the mating feature - so a wrong
measurement costs 5 minutes and a gram of filament, not a full print.
5. Instant preview. The 3D preview updates as sliders move (debounced, target under 100 ms for starter
parts). What you see is the mesh that exports.
6. Safe by default. Correct material suggestion, print orientation, and warnings are part of each part
definition, not a help page nobody reads.
Who it is not for
Not a CAD tool, not a marketplace, not a print service. No user accounts, no gallery, no sharing, no cloud
saves in v1. Files are generated locally and downloaded; that is the whole transaction.
Make My Fix - Claude Build Spec 2
=== PAGE 3 ===
 2. Non-negotiables and scope
Hard rules - a build that breaks one of these is wrong
Rule What it means in code
No AI, ever No AI APIs, no model calls, no API keys, no "smart" auto-measure from
photos in v1. Geometry is deterministic parametric code only.
Client-side only Static files only. No backend, no database, no serverless functions, no
analytics that receive measurements.
No accounts, no uploads Nothing is uploaded anywhere. Part parameters may be kept in
localStorage  on the user's own machine only.
Privacy line, stated in the UI "Measurements never leave your browser." Show it on the home page and
the export step.
Zero per-use cost Hosting is free-tier static hosting. The only recurring cost is the domain, about
$10-20/year.
Preview = export The preview mesh and the exported mesh come from the same geometry
function and the same parameters. Never two code paths.
Millimetres, always Internal unit is mm. Inch input is a display toggle that converts to mm;
geometry never works in inches.
In scope for v1
24 parts (Sections 6-7), each with wizard, diagram, preview, coupon, STL + 3MF export.
Fit slider (Tighter / Standard / Looser), per-printer calibration coupon, mm/inch toggle.
Material + print-settings recommendation per part, safety warnings per part.
Free / Pro / Commercial entitlement by offline licence key (Section 12).
Works offline after first load (service worker / cache), desktop and mobile browsers.
Out of scope for v1 - do not build
Photo-based measurement, AI suggestions, accounts, cloud storage, payments inside the app, a slicer,
printer connectivity, or sending files directly to a printer.
Freeform editing, text embossing beyond a part's listed parameters, or importing user STL files.
Make My Fix - Claude Build Spec 3
=== PAGE 4 ===
 3. The 5-step wizard - every part, same flow
1 Identify. Pick the part from the library grid (photo-style icon, plain name, one-line "use this when...").
Search by the broken thing ("fridge foot", "knob") not by geometry terms. Confirm the variant if the part has
one (for example D-shaft vs splined knob).
2 Measure. One diagram per part showing exactly where to measure, lettered A / B / C / D matching the
inputs. Each input is a slider plus a numeric field, with min, max, step, default, and a one-line measuring tip
("measure the metal shaft, not the plastic knob"). A "no calipers?" note gives the ruler / coin fallback where
one exists. Validate out-of-range values inline; never generate an impossible part silently - clamp and tell
the user, or block with a plain reason.
3 Preview. Live Three.js preview: orbit, zoom, wireframe toggle, and a dimensions overlay showing the
overall size. Show estimated print time band and filament grams (volume-based estimate, labelled as an
estimate). Fit slider lives here and on Step 4: Tighter / Standard / Looser, which shifts mating clearances by
-0.1 / 0 / +0.1 mm per side (Section 9).
4 Fit-test coupon. Always offered before the full export, never forced. The coupon is a small printable
piece containing only the mating feature (the bore, the thread boss, the clip gap, the pin hole) generated
from the same parameters and fit setting. Copy on this step: "Print this first. It takes minutes and tells you if
the fit is right." Also offer the per-printer calibration coupon (Section 9) once, and remember that it was
done.
5 Export. Buttons: Download 3MF (primary, for Bambu Studio) and Download STL. Show the
recommended material, layer height, walls, infill, and orientation for this part on the export screen and
inside the 3MF metadata. File names follow Section 11. No email, no account, no watermark on free
exports.
Global UI requirements
Home page: search box first, then parts grouped as Knobs & Dials, Clips Pins & Brackets, Feet Caps &
Spacers, Appliance Parts, Home & Storage, Enclosures.
Every page works with keyboard and on a phone; sliders must be usable by touch and by typing the
number.
Unit toggle mm / inch persists in localStorage , as do last-used parameters per part.
An undo-to-defaults button on every Measure step ("Reset to standard size") - many parts have a
common standard size and the default must be that size.
Error states are plain English and say what to change. No stack traces, no geometry-engine error text
shown raw.
Make My Fix - Claude Build Spec 4
=== PAGE 5 ===
 4. Tech stack and architecture
Layer Choice and rule
Geometry engine manifold-3d (WASM) - robust booleans, guaranteed manifold output. Runs in a
Web Worker so slider input never freezes the UI.
Preview Three.js, preview only. It renders the mesh the worker returns; it never builds
geometry itself.
3MF export lib3mf if the bundle stays lean, otherwise a hand-rolled ZIP + XML writer (3MF is a
ZIP containing 3D/3dmodel.model ). Must include units = mm and the print-
settings note in metadata.
STL export Binary STL written directly from the same mesh buffers. No ASCII STL.
App shell Static site - Vite + TypeScript (or plain ES modules if Claude prefers), no
framework requirement beyond fast first load. Total initial JS + WASM budget:
under 3 MB compressed if achievable; lazy-load the worker.
Hosting Cloudflare Pages or GitHub Pages, free tier. Custom domain about $10-20/year is
the only cost. HTTPS by default from the host.
Dual track OpenSCAD definitions for the hero parts (D-shaft knob, shelf pin, cable clip, fridge
foot) mirroring the same parameters and defaults, so they can also be published
through MakerWorld Parametric Model Maker (Section 13).
Explicitly do not use
No CadQuery, build123d, or any Python/server geometry. No server of any kind. No AI APIs. If a
library choice would require a backend, it is the wrong choice - stop and use the stack above.
Data flow
UI sliders -> parameter object -> Web Worker (manifold-3d)
  -> mesh (positions + indices) -> Three.js preview
                              -> STL writer  -> download
                              -> 3MF writer  -> download
Fit-test coupon = same part function, coupon mode = true
Debounce worker calls at about 80-120 ms while a slider drags; cancel or ignore stale results by sequence
number. Cache the last mesh per parameter hash so the Export step never recomputes unnecessarily. All
geometry functions are pure: same parameters in, same mesh out, every time.
Make My Fix - Claude Build Spec 5
=== PAGE 6 ===
 5. Project structure and the part data model
make-my-fix/
  index.html            home + library grid
  src/
    app.ts              routing (hash routes: #/part/<id>), wizard shell
    worker.ts           manifold-3d worker entry
    geometry/           one file per part: knob-d-shaft.ts, ...
    parts/              one definition per part: id, name, params, coupon
    export/             stl.ts, threemf.ts
    ui/                 wizard steps, slider component, preview.ts
  public/               diagrams (SVG), icons, manifest
  openscad/             hero-part .scad mirrors
  tests/                geometry + export tests (Section 14)
One declarative definition drives everything
Each part is a single definition object. The wizard inputs, validation, diagram labels, geometry call, coupon,
and export notes all read from it. Adding a part must mean adding one definition plus one geometry function
- never new UI code.
{
  id: "knob-d-shaft", name: "D-Shaft Knob",
  group: "Knobs & Dials",
  useWhen: "A knob on a round shaft with one flat side",
  material: "PETG", orientation: "Face down on the bed",
  params: [
    { key:"shaftDia", label:"Shaft diameter (A)", min:3, max:10,
      step:0.05, def:6, unit:"mm", tip:"Measure the metal shaft" },
    { key:"flatDepth", label:"Flat-side width (B)", ... def:4.5 },
    { key:"knobDia", label:"Knob outside diameter (C)", ... def:24 },
    { key:"knobHeight", label:"Knob height (D)", ... def:15 }
  ],
  fitClass: "rotating",        // drives clearance, Section 9
  coupon: "bore-slice",        // which coupon generator to use
  warnings: ["not-for-stove"]
}
Parameter rules for every part
2 to 4 user parameters maximum. Everything else is derived inside the geometry function (wall
thickness, fillets, boss size) using the constants in Appendix B.
Every parameter has min, max, step, and a default that is the most common real-world size, so a user
with the standard part can export without measuring anything except confirming the fit.
Geometry must stay valid across the whole min-max range - test the corners (all-min, all-max) in the
automated tests.
Round all derived mating dimensions through the fit system in Section 9. Geometry functions never
hard-code a clearance.
Make My Fix - Claude Build Spec 6
=== PAGE 7 ===
 6. Part library - the starter 12 (build these first)
Parameters are the user-facing measurements only. Defaults are the common standard size. Fit class drives clearance
(Section 9).
Part Parameters (default / range, mm) Coupon / notes
1. D-shaft knob Shaft dia 6 (3-10) - Flat width 4.5 (pots) or 4.6 variant (gas taps) - Knob
dia 24 (14-40) - Height 15 (10-25)
Bore slice. Fit: rotating.
Hero part #1, prototype
first. 1/4 in shaft = 6.35 /
5.54 flat preset.
2. Splined knob Shaft dia 6 (4-8) - Spline count 18 (12-24, step 1) - Knob dia 24 (14-40) -
Height 15 (10-25)
Bore slice with spline ring
segment.
3. Round-shaft
knob, M3 grub
screw
Shaft dia 6 (3-10) - Knob dia 24 (14-40) - Height 15 (10-25) - Grub
position derived
Bore slice. Geometry
adds M3 grub-screw hole
(3.2 clearance /
threaded-look boss) and
a flat inner boss. Fit:
rotating.
4. Shelf pin Pin dia 5 (3-7) - Pin length 12 (8-20) - Shelf rest length 14 (10-22) - Rest
style: flat / spoon (toggle)
Pin + short socket block.
5 mm is the System 32
standard - make it the
headline default. Fit:
sliding.
5. Cable clip Cable dia 6 (3-14) - Base width 16 (10-26) - Screw hole 4.2 (M4) fixed
option / adhesive variant
Clip-gap slice. Hero part.
Fit: snug on cable, not
crushing it.
6. Drawer / cabinet
pull
Hole spacing 96 (32-192, common presets 64 / 96 / 128 / 160) -
Projection 28 (20-40) - Bar dia 10 (8-14)
One-end mounting foot
only. Presets matter
more than free range
here.
7. Spacer / shim /
washer set
Inner dia 6 (2-20) - Outer dia 14 (ID+2 to 40) - Thickness 2 (0.5-10) - Qty
derived (export 1, note in UI)
Full part is its own
coupon - it is already tiny.
Fit: sliding.
8. Furniture foot /
cap
Leg width or dia 28 (15-60) - Height 20 (10-50) - Wall 2.4 derived -
Round / square toggle
Top rim slice (the socket
only). TPU
recommended. Fit: snug.
9. Wall / desk-edge
hook
Panel thickness 18 (10-40) - Hook depth 30 (20-50) - Load class light
only
Panel-grip slice.
Warning: light loads only,
not for hanging people /
heavy loads.
10. L-bracket Leg A 40 (25-80) - Leg B 40 (25-80) - Width 20 (15-40) - Hole dia 5.2
(4.2-6.2)
Corner section slice.
Thickness and gusset
derived from leg size.
11. Vacuum hose
adapter
End A dia 32 (25-60) - End B dia 35 (25-60) - Length 60 (40-100) - Wall
derived
One end ring only (each
end selectable). Tapered
step adapter if A and B
differ by more than 8.
12. Battery cover Length 60 (30-110) - Width 30 (18-60) - Lip height 3 (2-5) - Clip side
toggle
One short edge with the
clip. Fit: snug. Remote-
control covers are the
headline use.
Make My Fix - Claude Build Spec 7
=== PAGE 8 ===
 7. Part library - expansion 12 (24 total at launch)
Part Parameters (default / range, mm) Coupon / notes
13. Fridge foot (e.g.
Samsung)
Thread / stem dia 8 (6-12) - Stem length 18 (10-30) - Foot pad dia 38
(28-55) - Pad height 10 (6-18)
Stem + thread boss slice
only - never make the
user print the whole foot
to test a thread. TPU pad
variant toggle. Worked
example, Section 8.
14. Appliance knob
/ dial (generic)
Shaft type toggle: D / spline / round - Shaft dia 6 (3-10) - Dial dia 38 (24-
60) - Pointer toggle
Reuses knob geometry
1-3 with a dial body and
pointer mark. Warning:
not for stove / oven
(Section 10).
15. Dishwasher rack
clip
Wire dia 4 (3-5.5) - Clip length 28 (20-40) - Tine spacing 22 (16-30) Wire-grip slice. Material
note: heat + water -
PETG minimum, ASA
preferred.
16. Fridge shelf clip Shelf thickness 4 (3-6) - Rail width 20 (14-30) - Clip depth 18 (12-26) Shelf-edge slice. Fit:
snug.
17. Blind wand Length 300 (150-600) - Grip dia 10 (8-14) - Hook type toggle: S / eye Top 30 mm with the hook
only. Export splits parts
over 250 mm with a join
note if printer bed
requires it.
18. Curtain bracket Rod dia 19 (12-28) - Wall offset 70 (50-110) - Screw spacing 32 (fixed
pattern option)
Rod cradle slice. Light /
medium curtains only
warning.
Make My Fix - Claude Build Spec 8
=== PAGE 9 ===
 7b. Part library - expansion 12 (continued)
Part Parameters (default / range, mm) Coupon / notes
19. Pegboard hook Board thickness 6 (4-9) - Hook length 60 (30-120) - Wire dia 4 derived -
Angle toggle
Back-plate slice with both
peg prongs. Standard
pegboard hole spacing
25.4 (1 in) is fixed, not a
parameter.
20. Hinge / latch
(simple)
Leaf length 40 (25-70) - Leaf width 25 (18-40) - Pin dia 4 (3-6) One leaf + pin knuckle
segment. Light-duty
boxes / lids only.
21. Remote back
(battery door + back
shell lip)
Length 120 (80-180) - Width 45 (30-65) - Corner radius 6 (2-10) - Clip
count 2 (2-4)
One end with clips. If the
whole back is missing,
this is a lip-shell, not a
full remote body - say so
in the UI.
22. Raspberry Pi 3
enclosure
Board length 85 - Board width 56 - Port layout: Pi 3 preset (fixed) /
custom offsets - Wall 2, lid toggle
One corner + one port
cutout slice. Full spec in
Section 8. Preset must
be the real Pi 3 board: 85
x 56, ports on the
standard edges.
23. Furniture glide /
fridge glide pad
Pad dia 30 (20-50) - Thickness 4 (2-8) - Stem dia 8 (0 = adhesive, 6-10) Full part is small - it is its
own coupon. TPU.
24. Corner protector
/ edge cap
Panel thickness 18 (8-30) - Leg length 25 (18-40) - Radius 4 (2-8) Short corner slice. TPU
for impact use.
Growth rule: Parts 25-30 are added only from real user requests after launch. The data model in Section 5
must make that a one-definition change. Do not invent extra parts in v1.
Every part definition must also carry
A measurement diagram (SVG) with A / B / C / D labels matching its parameters.
Recommended material, orientation, and any safety warning keys (Section 10).
A coupon generator and a fit class. A part without a coupon does not ship.
Make My Fix - Claude Build Spec 9
=== PAGE 10 ===
 8. Two worked examples - build and test against these
Example A: Samsung fridge foot
1. User searches "fridge foot", picks part 13. Identify screen says: "For screw-in levelling feet on fridges
and appliances. Measure the stem that screws into the fridge, or the threaded hole it came out of."
2. Measure: A = stem / thread diameter (default 8), B = stem length (18), C = pad diameter (38), D = pad
height (10). Diagram shows a side view of the foot with the stem up, calipers on the stem. Tip: "If the
foot is lost, measure the hole in the fridge frame instead - and use the fit-test coupon first."
3. Preview shows the foot sole-down (its print orientation), with a TPU pad variant toggle.
4. Coupon: only the stem and a short thread boss in a flat disc - about 15 minutes or less of printing. User
screws the coupon in. Too tight / too loose -> adjust the fit slider and reprint the coupon only.
5. Export: 3MF named make-my-fix_fridge-foot_8mm-stem.3mf , material PETG (ASA if the fridge sits in
a hot garage), 4 walls, sole-down, no supports.
Thread honesty: v1 models the stem as a smooth / lightly ribbed boss sized by the fit system, not a
true helical thread, unless Claude implements a real thread profile for this part. The UI must say
"ribbed stem - grips the thread" if that is what ships. Never label a smooth boss as a threaded part.
Example B: Raspberry Pi 3 enclosure
1. User picks part 22. Identify: "Two-part case for a Raspberry Pi 3. Start from the Pi 3 preset, or enter
your board's size."
2. Measure / configure: board length 85, board width 56 (both editable for clone boards), port positions
from the Pi 3 preset with per-port offset sliders only in "custom" mode, toggles for top vents, GPIO slot,
and 4 mounting holes (M2.5, positions derived from board size with the standard Pi mounting pattern as
the preset).
3. Preview: base and lid shown exploded; orbit to check every port cutout lines up with the preset diagram
beside the preview.
4. Coupon: one corner of the base with one USB cutout and one mounting hole - print it, drop the board
corner in, confirm port alignment before printing the full case.
5. Export: two files (base + lid) or one 3MF containing both bodies, named per Section 11. Material PLA or
PETG, vents on, orientation: base open-side up, lid face-down.
Make My Fix - Claude Build Spec 10
=== PAGE 11 ===
 9. Fit, tolerances, and calibration - the numbers that make it work
FDM printing is not exact: expect plus/minus 0.2 mm overall, and holes print 0.1-0.3 mm undersize. The
whole fit system exists so a first print fits. Apply clearances per side, on the mating dimension, before
generating geometry.
Fit class Clearance per side Used by
Press 0 to 0.05 mm Pins meant to stay put
Snug 0.1 mm Caps, covers, shelf clips, feet sockets
Sliding 0.15-0.2 mm Shelf pins, spacers, drawers
Rotating 0.25 mm All knobs on shafts
Loose 0.3-0.4 mm Covers that must come off easily
Fixed rules
Bore = shaft + 0.2 mm as the starting point for round bores, then the fit class and fit slider adjust from
there.
D-shaft standards: 6 mm shaft with a 4.5 mm flat (volume / potentiometer knobs) or 4.6 mm flat (gas-
tap style); 1/4 inch = 6.35 mm shaft / 5.54 mm flat. Offer all three as one-tap presets on the D-knob.
Shelf pin standard: 5 mm pin, System 32. Default it; do not make the user discover it.
Fit slider: Tighter = -0.1 mm per side, Standard = as tabled, Looser = +0.1 mm per side. The slider
value is shown in mm in the UI ("Standard (+0.25 mm rotating clearance)") so a repeat user learns their
printer's offset.
Per-printer calibration coupon: a one-time downloadable plate with holes and pegs at known sizes
(for example holes at 5.8 / 6.0 / 6.2 / 6.4 for a 6 mm shaft). The user prints it, finds which hole fits their
shaft, and the app stores that offset in localStorage  and applies it to every bore afterwards. This is the
single most valuable accuracy feature - build it in Phase 1, not as an afterthought.
Minimum walls: derived geometry never goes below 1.6 mm wall around a bore or 2.0 mm on a load
face; if a user's parameters would, the wizard warns and offers the nearest valid size.
Make My Fix - Claude Build Spec 11
=== PAGE 12 ===
 10. Materials, print settings, and safety
Material Heat deflection (approx.) Use it for
PLA 57 C Indoor, low-heat, test fits and coupons
PETG 69 C Default for functional parts - knobs, clips, brackets, feet
ASA 100 C Outdoor and hot places; needs an enclosed printer
TPU - Feet, grips, pads, protectors - anything that must flex or grip
Default print profile shown on every export
Layer height 0.2 mm - Walls 3-4 - Infill 15-25% - No supports unless the part definition says otherwise.
Orientation is per part and stored in its definition ("face down", "sole down", "open side up"). The
exported mesh is already in print orientation - the user should not have to rotate it in Bambu Studio.
Hot / wet parts (dishwasher clip, parts near heat): PETG minimum, ASA preferred, and the wizard says
why.
Safety warnings - hard-coded, not optional copy
Never recommend, and actively warn against: stove / oven knobs and any part near open heat;
safety-critical parts; load-bearing parts (anything holding a person, a shelf of heavy items, or
overhead weight); and food-contact parts. The warning appears on the relevant parts (appliance dial,
hooks, brackets) at the Measure step and again on Export. Wording: "Do not use a printed part where
heat, weight, or safety depends on it. Printed plastic is weaker and melts sooner than the original
part."
Hooks and brackets carry a "light loads only" line with a plain example of what light means (keys,
towels, cables).
Warnings are data on the part definition ( warnings: [] ), rendered by the wizard - not hand-written per
page, so none can be forgotten when a part is added.
Make My Fix - Claude Build Spec 12
=== PAGE 13 ===
 11. Export - STL and 3MF for Bambu Studio
Formats: 3MF primary, binary STL secondary. Both from the identical mesh. Units mm, Z-up, sitting on
Z = 0 in print orientation.
Mesh quality: output must be manifold (that is why manifold-3d is the engine), with no self-intersections
across the full parameter range. Curve resolution: circles at 64 segments minimum on bores, scaled so
small parts stay smooth and large parts stay under about 500k triangles.
File naming: make-my-fix_<part-id>_<key-dimension>.<ext>  - for example make-my-fix_knob-d-
shaft_6mm.3mf , make-my-fix_fridge-foot_8mm-stem.stl , coupons get a _coupon  suffix, Pi case files
get _base  / _lid .
3MF metadata: part name, parameters used, fit setting, recommended material, layer height, walls,
infill, and orientation note. If hand-rolling the 3MF writer, include at minimum the model XML with units
and a metadata group; validate output by opening it in Bambu Studio during testing.
Bambu Studio check: every part, at defaults, must import into Bambu Studio with no repair prompt,
slice with the part's recommended profile, and show the expected dimensions in the slicer. This is an
acceptance test (Section 14), not a hope.
No lock-in tricks: free exports are complete files. Pro gates extra parts and presets (Section 12), never
the quality or usability of a free export.
12. Pricing and entitlements - without accounts
Tier Price What it unlocks
Free core $0 Starter 12 parts, all coupons, calibration coupon, STL + 3MF,
personal use
Pro pack $6.90-$9.90 one-time All 24+ parts, all presets, custom port mode on the Pi enclosure,
future part drops
Commercial licence $49-$99 lifetime Right to sell prints made with the tool; everything in Pro
No subscription for the app itself inside MakerLab. One-time only - this is a positioning feature, say so
on the pricing page.
Entitlement without a server: licence keys are signed offline (for example an Ed25519-signed key the
app verifies with a bundled public key). The user pastes a key once; it is stored in localStorage . Key
generation happens outside the app at sale time (MakerWorld's payment route, Section 13, or a simple
checkout that emails a key). Claude should build the verify side and a small standalone key-generator
script for the owner - never a licence server.
Free tier must be genuinely useful: a user who never pays can still fix the 12 starter problems end to
end.
Make My Fix - Claude Build Spec 13
=== PAGE 14 ===
 13. The MakerLab / MakerWorld route
There is no self-upload for MakerLab partner apps. The listing is earned in this order, and the app
should be built assuming this sequence:
1. Build the standalone app first and host it on Cloudflare Pages or GitHub Pages on its own domain.
2. Prove it with real prints. Print and photograph the starter parts, especially the three prototypes (D-
shaft knob, shelf pin, cable clip) and the fridge foot. Keep a simple results log: part, printer, material, fit
outcome.
3. MakerWorld on-ramp: publish the hero parts as OpenSCAD parametric models via MakerWorld
Parametric Model Maker (the dual-track files in Section 4). This builds a MakerWorld presence and
proves demand with download numbers.
4. Apply for MakerLab through support@makerworld.com for MakerLab review, under the MakerWorld
UGC Software Terms (updated 28 October 2026).
Do not use devpartner@bambulab.com for MakerLab. That address is for Fleet Hub only. Any
contact block, README, or application draft Claude generates must use support@makerworld.com
for the MakerLab application.
Terms the business must be ready for (build / plan implications)
The developer is the licensor and payee; MakerWorld routes payment through a payment service
provider (PSP). The offline licence-key system in Section 12 must be able to issue keys from a PSP
sale notification or manual fulfilment.
Critical defects must be fixed within 14 days or refunded. Practical implication: keep a tested
rollback build deployable at all times, and keep the geometry test suite (Section 14) green before every
deploy.
Voluntary delisting needs 30 days' notice. Note it in the owner's launch checklist; no code
implication.
Data position stays simple and statable in the application: the app collects nothing, uploads nothing, and
measurements never leave the browser.
Still needed from the owner before the application is sent (not needed to build): the final app name confirmation, the live app
URL / demo link, and the free vs paid decision per tier as priced in Section 12.
Make My Fix - Claude Build Spec 14
=== PAGE 15 ===
 14. The 12-week build plan and acceptance tests
Phase Weeks Deliverable
1. Core +
prototypes
1-3 App shell, wizard, worker + manifold-3d pipeline, Three.js preview, STL export,
calibration coupon. Three parts working end to end, in this order: D-shaft knob,
shelf pin, cable clip. Print all three.
2. Starter 12 4-6 Remaining 9 starter parts, 3MF export, fit slider wired into every part, diagrams
for all 12.
3. Expansion 12 7-9 Parts 13-24 including the fridge foot and the Raspberry Pi 3 enclosure with
preset + custom port mode.
4. Hardening 10 Licence-key entitlements, offline support, mobile polish, full acceptance-test
pass, print-test log for all 24 at defaults.
5. MakerWorld on-
ramp
11 OpenSCAD hero parts published via Parametric Model Maker; standalone app
live on its domain.
6. Partner
application
12 Application to support@makerworld.com with live URL, print evidence, and
download numbers.
Acceptance tests - the build is not done until all pass
1. Every part generates a manifold mesh at default, all-min, and all-max parameters (automated geometry
tests).
2. Preview mesh and exported mesh have identical vertex / triangle counts for the same parameters.
3. Every exported 3MF and STL at defaults imports into Bambu Studio with no repair prompt and correct
dimensions.
4. Every part's coupon contains only its mating feature and prints in a fraction of the full part's time.
5. Changing the fit slider changes the mating dimension by exactly 0.1 mm per side per step, verified on
the D-knob bore.
6. Calibration offset stored once applies to all bores and survives a page reload.
7. The app makes zero network calls after first load, other than static assets - verify in browser dev tools.
No analytics beacons.
8. Full wizard completable on a phone-width viewport using only touch, and with keyboard only.
9. Safety warnings render on every part whose definition carries them, at Measure and at Export.
10. A fresh user can go from home page to a downloaded fridge-foot 3MF using only the on-screen
instructions.
Make My Fix - Claude Build Spec 15
=== PAGE 16 ===
 Appendix A - Copy-paste starter prompt for Claude
Paste this into Claude Code in an empty project folder, with this document saved in the same folder as
SPEC.md :
Read SPEC.md in this folder and build exactly what it specifies:
Make My Fix, a client-side-only parametric repair-parts web app.
Start with Phase 1 (Section 14): app shell, 5-step wizard,
manifold-3d in a Web Worker, Three.js preview, binary STL export,
the per-printer calibration coupon, and the first three parts in
this order - D-shaft knob, shelf pin, cable clip.
Hard rules: no server, no database, no accounts, no uploads, no AI
or AI API keys, no CadQuery/build123d. Preview mesh and export mesh
must come from the same geometry function. Apply the clearance
table and bore rule in Section 9 exactly. Include the safety
warnings in Section 10 as data on each part definition.
After Phase 1, show me how to run it locally and print-test
the three parts, then wait for my go-ahead before Phase 2.
Appendix B - Every numeric constant in one place
Constant Value
FDM accuracy assumption +/- 0.2 mm; holes print 0.1-0.3 mm undersize
Clearances per side Press 0-0.05 - Snug 0.1 - Sliding 0.15-0.2 - Rotating 0.25 - Loose
0.3-0.4 mm
Bore rule Bore = shaft + 0.2 mm, then fit class + fit slider
Fit slider steps Tighter -0.1 / Standard 0 / Looser +0.1 mm per side
D-shaft presets 6 mm / 4.5 mm flat (pots) - 6 mm / 4.6 mm flat (gas taps) - 6.35 mm /
5.54 mm flat (1/4 in)
Shelf pin standard 5 mm, System 32
Pegboard hole spacing 25.4 mm (1 in), fixed
Raspberry Pi 3 board preset 85 x 56 mm, M2.5 mounting pattern
Material heat deflection PLA about 57 C - PETG about 69 C - ASA about 100 C
Default print profile 0.2 mm layers, 3-4 walls, 15-25% infill
Minimum derived walls 1.6 mm around bores, 2.0 mm on load faces
Pricing Free core - Pro $6.90-$9.90 one-time - Commercial $49-$99 lifetime
Running cost Domain only, about $10-20/year; free static hosting
MakerWorld terms dates UGC Software Terms updated 28 Oct 2026 - critical defect fix 14
days - delisting notice 30 days
Build timeline About 12 weeks solo, phases in Section 14
Make My Fix - Claude Build Spec 16
