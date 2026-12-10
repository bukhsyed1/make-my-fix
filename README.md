# Make My Fix

Measure-to-fit replacement parts for Bambu Lab printer owners. The user picks the broken part, enters 2-4 measurements, prints a quick fit-test coupon, then downloads a print-ready **3MF** (or STL) for Bambu Studio.

- **Static and client-side only.** No server, database, accounts, uploads, analytics or AI. Every shape is built on the user's device by deterministic code: manifold-3d (WASM) in a Web Worker. *Measurements never leave your browser.*
- **One geometry function per part,** used for the 3D preview, the coupon and the export. What you see is what you download.
- **mm everywhere inside.** Inches are a display toggle only.
- **Works offline** after the first visit (service worker; production builds only).
- 32 parts (24 from the spec, plus 8 added from research into the most commonly replaced parts - see [research/common-parts-research.md](research/common-parts-research.md)), plus a one-time printer calibration plate. Safety warnings are stored as data on each part.

## Run it

```powershell
npm install
```
```powershell
npm run dev
```
Open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload. Polling is on because mapped drives like `Z:` miss file events. |
| `npm test` | 318 tests: every part at default, min, max and every option, full and coupon. Checks: manifold, flat on the bed, under the triangle budget. Also export formats, fit maths, calibration, licences, no-network scan, determinism. |
| `npm run typecheck` | TypeScript strict check |
| `npm run build` | Production build into `dist/`, about 1.3 MB total (the WASM engine is 0.6 MB) |
| `npm run release` | Tests, then build, then snapshot `dist/` into `releases/<version>_<date>/` with SHA-256 hashes (your rollback copies) |
| `npx vite preview` | Serve the built `dist/` locally to check the production build, including offline mode |

## Deploy (any static host)

`dist/` is plain files with relative paths (`base: './'`), so it works at a domain root or in a sub-folder.

- **Cloudflare Pages:** build command `npm run build`, output folder `dist`.
- **GitHub Pages:** push `dist/` to a `gh-pages` branch, or use the official Pages action with `path: dist`.
- **Netlify / any web server:** upload `dist/`.

Serve `.wasm` as `application/wasm` (all the hosts above do). A strict Content-Security-Policy is set in `index.html` (`connect-src 'self'`), so the page cannot send data anywhere even by accident.

**Rollback:** redeploy any `releases/<version>_<date>/` folder unchanged.

## Licence keys (Pro / Commercial)

Keys are Ed25519-signed and checked **offline** in the browser against the public key in `src/licence/publicKey.ts`. Key format: `MMF1.<payload>.<signature>`.

```powershell
npm run keygen -- issue --tier pro --id ORDER-123
```
```powershell
npm run keygen -- issue --tier commercial --id ORDER-456
```
```powershell
npm run keygen -- issue --notification sale.json
```
```powershell
npm run keygen -- verify MMF1.xxxx.yyyy
```

- The signing key is in `keys/licence-private.json`. **Keep it secret and back it up.** It is git-ignored. If it is lost, existing app builds will not accept keys from a new one.
- `npm run keygen -- init` makes a new key pair and rewrites `publicKey.ts`. Only do this before launch, because it invalidates every key already issued.
- Test keys for trying Pro and Commercial locally are in `keys/dev-test-keys.txt` (IDs `DEV-TEST-PRO`, `DEV-TEST-COMMERCIAL`). They are signed with the same private key, so before launch either run `init` again or simply never share them.
- Set the buy links in `src/config.ts` (`BUY_PRO_URL`, `BUY_COMMERCIAL_URL`). While they are empty, the pricing page shows "Coming soon on MakerWorld".

## Tiers

Tiers are set per part (`tier: 'free' | 'pro'` in `src/parts/*.ts`), so they are easy to change.

- **Free (19 parts):** parts 1-12, **13 the fridge foot**, and research parts 25-30 (dishwasher wheel, bed slat holder, tube plug, zipper pull, buckle, shower holder). The spec lists the fridge foot under Pro, but it is also the headline promise, and acceptance test 10 has a fresh user download it. So it ships free. Move it to Pro with one line if you prefer.
- **Pro (13 parts):** parts 14-24, 31 window crank and 32 tap-to-hose adapter, plus the Pi enclosure's custom port mode. Pro parts can always be measured and previewed; only the download is locked.
- Free files are full quality: no watermark, no reduced resolution.

## MakerLab / MakerWorld

For the MakerLab partner route, email **support@makerworld.com** (MakerWorld support), with a link to the deployed app and a short demo video.

## OpenSCAD versions (hero parts)

`openscad/` has stand-alone `.scad` files for the D-shaft knob, shelf pin, cable clip and fridge foot. They use the same fit formula (`fit.scad`), so their numbers match the app. Each has Customizer sections and a `coupon` switch. *OpenSCAD was not installed on the build machine, so render each one once in OpenSCAD before you publish them.*

## Project layout

```
src/core        constants (Appendix B), fit system, storage, estimates, warnings, types
src/geometry    kernel (manifold-3d helpers) + one file per part + calibration plate
src/parts       part definitions: parameters, ranges, tips, presets, warnings, print profile
src/diagrams    SVG measurement diagrams (lettered A-D)
src/export      binary STL + 3MF writers, file names, metadata
src/licence     offline Ed25519 verification and entitlement
src/ui          wizard, home, calibrate, pricing/licence/privacy pages, 3D preview, worker client
src/worker.ts   geometry Web Worker
scripts         keygen, release snapshot
tests           geometry sweep + acceptance tests
openscad        hero parts in OpenSCAD
```

### Adding a part

1. Add `src/geometry/<id>.ts`. Return bodies already in print orientation, resting on Z=0 with no supports needed. Get every clearance from `fit`; never hard-code one.
2. Add `src/parts/<id>.ts` with its parameters, `couponParams`, warnings, profile and `fileKey`.
3. Register it in `src/geometry/index.ts` and `src/parts/index.ts`, and add a diagram in `src/diagrams/index.ts`.
4. Run `npm test`. The sweep checks the new part at every corner of its parameter ranges automatically.

## Launch checklist

- [ ] Print-test every free part at its default size (log below). At least the fridge foot, D-knob and shelf pin at min and max.
- [ ] Import one 3MF from each part group into **Bambu Studio** and check it lands flat, with the right scale, in mm, and needs no supports.
- [ ] Run `keygen init` (fresh keys), rebuild, and issue yourself a test key.
- [ ] Fill in the buy URLs in `src/config.ts`.
- [ ] `npm run release`, then deploy, then check offline mode (load once, go offline, reload).
- [ ] Check on a phone: search, measure with the number pad, export.
- [ ] Commitments to buyers: fix reported fit or geometry bugs **within 14 days**; give **30 days' notice** before delisting or retiring a paid part; keep the previous release folder ready to roll back.

## Print-test log (template)

| Date | Part | Params (key values) | Fit step | Calibrated? | Printer / nozzle | Material | Result (fits / tight / loose / failed) | Notes |
|---|---|---|---|---|---|---|---|---|
| | fridge-foot | M8, 18 mm stem | 0 | no | | PETG | | |
| | knob-d-shaft | 6 / 4.5 | 0 | no | | PLA | | |
| | shelf-pin | 5 mm | 0 | no | | PETG | | |

## Safety

Do not use a printed part where heat, weight, or safety depends on it. Printed plastic is weaker and melts sooner than the original part. The app refuses stove and oven knobs by design, and it shows each part's warnings on the Measure and Export steps.
