# Commonly replaced parts: research for Make My Fix

*Researched 2026-12-09. Sources: eBay and Amazon category pages (via search; ranks change daily), Etsy shops, MakerWorld, Printables, Thingiverse, Prusa's Replacement Parts contest (3,500+ entries), appliance-parts retailers, Hackaday, Make:, All3DP, SlashGear and iFixit.*

## How to read this

- **No live sales ranking was reachable.** eBay and Amazon best-seller order needs a logged-in or seller tool such as Terapeak, and Etsy sorting needs the live site.
- The evidence below is "this keeps showing up". It comes from four places:
  - retail listings for cheap universal packs (eBay, Amazon, Home Depot, Ace);
  - lots of independent printable designs for the same broken part;
  - contest entries;
  - repair write-ups.
- A part that scores high on all four is a strong candidate.
- The filter for this app is narrower than "popular". The part must:
  - be fixable from **2-4 measurements**;
  - not be safety- or heat-critical;
  - print without supports.

## What the research says overall

1. **The winners are small, cheap and non-structural.** Knobs, clips, brackets, covers, feet and caps come up everywhere (All3DP, 3ERP, Printed Bay, iFixit). Every source warns off load-bearing, safety-critical and hot parts. This matches the app's safety rules.
2. **Discontinued and "not sold separately" parts drive demand.** Makers usually stock spares for only a few years. IKEA gives away *small* spares but will not sell *bigger* ones (IKEA support pages). One Hackaday writer found nobody sells a glove-box clip at all.
3. **Big money gaps exist.** For example, a $40 OEM washing-machine knob (r/rescueprint), and one household that estimates it saved $1,400 in a year (Business Insider; anecdotal).
4. **Material matters more than shape.** PLA failed within weeks in dishwashers and melted on car visors. PETG, ASA or PC are the right choices. The app's per-part print profile already handles this.
5. **Knob packs are among the most popular printable models.** The "Ultimate DIY Replacement Knob Pack" was big enough that Prusa gave it an honourable mention outside the contest rules. This confirms the app's knob-first ordering.

## Already covered by the app (keep and promote)

| Research signal | App part | Notes |
|---|---|---|
| Appliance and washer knobs (very strong) | D-shaft, splined and grub knobs; appliance dial | Keep the stove/oven refusal. eBay's universal *stove* knob packs show the demand, but we must not serve it. |
| Remote battery covers (very strong: "single most common version") | Battery cover, remote back | |
| Furniture feet, leg caps, glides (strong: eBay and Home Depot ranked categories) | Furniture foot, glide pad, fridge foot | |
| Dishwasher rack clips and tine clips (strong: retailer "popular" lists) | Dishwasher rack clip | |
| Fridge shelf brackets (strong: Printables fridge-repair contest) | Fridge shelf clip | |
| Cable clips (Prusa contest honourable mention) | Cable clip | |
| Shelf pins / shelf supports (IKEA spares) | Shelf pin | |
| Blind wand and holder (several designs) | Blind wand | |
| Curtain rod brackets | Curtain bracket | |
| Vacuum nozzles and adapters (All3DP) | Vacuum adapter | |
| Hinges (32k+ downloads on one Thingiverse hinge) | Hinge | |
| Drawer and cabinet handles (11k likes on one universal handle) | Drawer pull | |

The current library already lines up with the strongest demand. The gaps are below.

## Gaps: new parts worth adding, ranked

**Scoring** (each out of 5):
- **D (demand):** how strongly and widely it appears.
- **F (fit):** how well it suits "2-4 measurements, prints without supports".
- **S (safety):** 5 means low risk.

| # | Part | Evidence | Measurements (letters) | D | F | S | Tier idea |
|---|---|---|---|---|---|---|---|
| 1 | **Dishwasher rack wheel** (wheel + snap axle) | Retailers list wheel assemblies as popular. Many brand-specific designs exist (Samsung, Bosch, Whirlpool, GE). One measured axle is 6.57 mm; wheels are 25-38 mm. | A axle Ã˜, B wheel Ã˜, C wheel width, D clip/shoulder length | 5 | 5 | 5 | Free |
| 2 | **Bed slat holder / slat end cap** | Amazon bed-parts rankings, plus many designs (37Ã—8, 33.5Ã—8 mm slats). IKEA won't sell the bigger parts. | A slat width, B slat thickness, C pin/rail Ã˜ or rail lip, D depth | 5 | 5 | 4 | Free |
| 3 | **Side-release buckle** (strap clip) | Many designs. A parametric buckle for 10-60 mm webbing exists. Backpack, pet and luggage straps. | A strap width, B strap thickness, C (option) sew-in vs screw-on | 4 | 4 | 3 (not for climbing or child seats: needs a warning) | Free |
| 4 | **Zipper pull tab** | Many designs. Hackaday says sliders fail but pulls work. | A slider-loop width, B loop thickness, C tab length | 4 | 5 | 5 | Free |
| 5 | **Garden-hose / faucet adapter** | Popular on Printables (4.1k downloads for a Gardena-style connector; indoor faucet adapter about 1k). | A thread size choice (Â¾" GHT, M22/M24 aerator), B barb Ã˜, C length | 4 | 4 | 4 (water pressure: low-pressure warning) | Pro. Reuses the fridge-foot thread code. |
| 6 | **Shower head holder / rail clamp** | Several "replacement for broken original" designs. Standard 18-25 mm rails. | A rail Ã˜, B hose-cone top Ã˜, C angle | 4 | 4 | 4 | Free |
| 7 | **Window crank handle** | Ace has 170 items, Home Depot and Lowe's carry universal handles. Ace says the stem spline shape is what to match. | A spline Ã˜, B tooth count, C handle length, D set-screw yes/no | 4 | 4 (reuses the splined-knob bore) | 4 | Pro |
| 8 | **Vertical-blind carrier stem / slat hanger + valance clip** | Strong eBay presence (repair kits, carriers, valance clips with many sold). | Hanger: A slat width, B slat thickness, C hook gap. Valance clip: A rail height, B valance thickness | 4 | 3 (carrier gears are fiddly; the hanger and clip are easy) | 5 | Free (hanger, clip) |
| 9 | **Sun visor clip / car trim clip** | Very common on eBay and MakerWorld, and the visor clip is the top car item. Heat matters. | A visor-rod Ã˜, B base hole spacing, C screw Ã˜ | 4 | 3 (bases vary by car) | 3 (ASA only, heat warning) | Pro. "Car" group, ASA profile. |
| 10 | **Tube / pipe end cap and plug** (chair legs, rails, tubes) | eBay and Home Depot leg-tip categories. Round and square tube caps. | A tube outer or inner size, B shape (round/square/rect), C depth, D wall | 4 | 5 | 5 | Free. Extends the furniture foot. |
| 11 | **Cam-lock nut / furniture dowel** | All3DP says IKEA cam nuts are often lost or snapped. Cam-lock kits are big sellers. | A cam Ã˜ (15 mm typical), B depth, C bolt slot | 3 | 3 (printed cams strip; dowels are easy) | 4 | Free (dowel), Pro (cam) |
| 12 | **Shelf-support "spoon" with a sleeve for a stripped hole** | Variant of the shelf pin for worn holes. | Add an oversize-sleeve option to the shelf pin | 3 | 5 | 4 | Option on the existing part |
| 13 | **Desk cable grommet** | Very common household item, simple cap and ring. | A hole Ã˜, B desktop thickness, C slot width | 3 | 5 | 5 | Free |
| 14 | **Cabinet door bumper / door stop wedge** | Popular wedges on Thingiverse; bumpers less so. | Bumper: A Ã˜, B height. Wedge: A gap height | 3 | 5 | 5 | Free |
| 15 | **Toilet seat hinge** | Exists, but every brand differs. | Many dimensions | 3 | 2 | 3 | Skip for now |
| 16 | **Glove-box latch / clip, fridge door bin, freezer drawer** | Commonly broken but large or model-specific. | Too many dimensions | 4 | 1 | 4 | Out of scope. Point users to model-specific files. |

### Recommended next batch (in this order)

> **Status 2026-12-10: all of these are now in the app** as parts 25-32: dishwasher-wheel, bed-slat-holder, tube-plug, zipper-pull, strap-buckle, shower-holder, window-crank (Pro), hose-adapter (Pro). New groups: *Bath, Window & Garden* and *Bags & Straps*. New warnings: `not-life-safety`, `low-pressure`.

1. **Dishwasher rack wheel.** Highest demand, perfect fit with the app, and builds on the existing dishwasher clip.
2. **Bed slat holder.** Huge Amazon category, two or three measurements, prints flat.
3. **Tube end cap / plug.** Round, square and rectangular, inside or outside. Cheap to build as a sibling of the furniture foot.
4. **Zipper pull tab** and **side-release buckle.** A new "Bags & Straps" group. The buckle needs a "not for life-safety straps" warning.
5. **Shower-rail head holder.**
6. **Window crank handle** (Pro). Reuses the spline bore.
7. **Garden-hose / faucet adapter** (Pro). Reuses the thread engine. Needs a low-pressure warning.

That brings the library from 24 to about 31. It also adds two new groups ("Bags & Straps", "Outdoor & Garden"). A future "Car" group would start with the visor clip.

### Safety notes to add as warning data

- **Buckle:** "Not for climbing, lifting, pet leads on strong dogs, or child seats."
- **Hose adapter:** "Low pressure only (garden tap, sink). Not for mains supply lines or under-sink plumbing."
- **Car parts:** "Print in ASA. PLA and PETG soften in a parked car. Nothing that affects seat belts, airbags, pedals or steering."
- **Dishwasher wheel:** "Use PETG or better; PLA breaks within weeks in a dishwasher."

## Sources

- [3ERP: 3D printing replacement parts](https://www.3erp.com/blog/3d-printing-replacement-parts-process-tips-and-methods/)
- [The Printed Bay: remote battery cover problem](https://www.theprintedbay.com/blog/3d-printed-replacement-parts-home-repair/)
- [Asked3D: what works, what lasts](https://asked3d.com/guides/3d-printed-replacement-parts)
- [PrintWonders: 10 hard-to-find spare parts](https://www.printwonders.shop/en/blog/10-hard-to-find-spare-parts-3d-printing)
- [All3DP: fix your house with 3D printed replacement parts](https://all3dp.com/2/fix-your-house-with-3d-print-replacement-part/)
- [All3DP: IKEA replacement parts](https://all3dp.com/2/ikea-replacement-parts-how-to-design-3d-print-them/)
- [All3DP: best printed hinges](https://all3dp.com/2/3d-printed-hinge-great-curated-models-to-3d-print/)
- [Prusa: Replacement Parts contest](https://blog.prusa3d.com/contest-repairs_81891/) and [winners](https://blog.prusa3d.com/replacement-parts-contest-winners_84174/)
- [Fabbaloo: Prusa contest and spare parts](https://www.fabbaloo.com/news/prusa-researchs-design-contest-reveals-potential-for-3d-printed-spare-parts)
- [Printables: Ultimate DIY Replacement Knob Pack](https://www.printables.com/model/580299-ultimate-diy-replacement-knob-pack-for-samsung-sme)
- [Printables: fridge repairs contest](https://www.printables.com/contest/475-fridge-repairs)
- [eBay: knobs parts](https://www.ebay.com/shop/knobs-parts)
- [eBay: chair/table leg tips](https://www.ebay.com/t/Metal-Chair-Table-Leg-Tip-Furniture-Parts/179690/bn_89099741)
- [eBay: blind clips](https://www.ebay.com/t/Blind-Clips/20585/bn_7023252965)
- [eBay: vertical blind repair carrier](https://ebay.com/itm/176608486561)
- [eBay: comb gear rack](https://ebay.com/itm/154256364296)
- [CherryPicks: bed replacement parts on Amazon](https://www.cherrypicksreviews.com/bed-replacement-parts)
- [CherryPicks: furniture hardware](https://www.cherrypicksreviews.com/furniture-hardware)
- [Home Depot: furniture caps and tips](https://www.homedepot.com/b/Furniture/Caps-Tips/N-5yc1vZc7pcZ1z0xd5q)
- [PartSelect: dishwasher parts](https://partselect.com/Dishwasher-Parts.htm)
- [AppliancePartsPros: dishrack components](https://www.appliancepartspros.com/dishrack-components-p13.html)
- [Printables: dishwasher wheel (Samsung DD58)](https://prusaprinters.org/pl/prints/50171-dishwasher-wheel-samsung-dd58)
- [MakerWorld: dishwasher wheels](https://makerworld.com/en/models/782848-dishwasher-wheels)
- [Make: a Printrbot fixed my dishwasher](https://makezine.com/article/digital-fabrication/3d-printing-workshop/a-printrbot-fixed-my-dishwasher/)
- [Printables: bed slat holder](https://www.printables.com/model/584790-bed-slat-holder-no-support)
- [GoodPrints3D: vertical blind carrier repair](https://www.goodprints3d.com/blogs/3d/vertical-blind-carrier-and-slat-repair-collection-a-3d-printed-fix-for-broken-blind-carriers-and-torn-vanes)
- [Printables: blind wand holder](https://printables.com/model/575615-window-blind-adjustment-rod-holder)
- [Printables: side release buckle](https://www.printables.com/model/227892-side-release-buckle-replacement)
- [MakerWorld: zipper pull replacement](https://makerworld.com/en/models/2276609-zipper-pull-replacement)
- [Hackaday: printed zipper repair](https://hackaday.com/2026/03/14/this-printed-zipper-repair-requires-no-unsewing/)
- [Printables: shower head holder](https://www.printables.com/model/682805-shower-head-holder)
- [Printables: toilet seat hinge](https://www.printables.com/model/1444257-toilet-seat-replacement-hinge)
- [Ace Hardware: window cranks and operators](https://www.acehardware.com/departments/hardware/window-and-screen-hardware/window-operators-and-cranks/5887393)
- [Lowe's: casement window hardware](https://www.lowes.com/pl/window-hardware/casement-window-hardware/4294711098)
- [SlashGear: car parts you can 3D print](https://www.slashgear.com/2231358/car-parts-can-3d-print/)
- [Hackaday: glove box repair](https://hackaday.com/2018/02/05/repairs-you-can-print-a-little-love-for-the-glove-box)
- [iFixit: 3D printing spare parts is not a silver bullet](https://www.ifixit.com/News/115742/3d-printing-spare-parts-is-cool-but-not-a-silver-bullet)
- [Business Insider: $1,400 saved in a year](https://www.businessinsider.nl/i-bought-my-husband-a-3d-printer-for-fun-its-changed-how-we-fix-things-around-the-house-and-saved-us-1400-just-this-year)
- [IKEA: spare parts policy](https://www.ikea.com/us/en/customer-service/knowledge/articles/522e74e1-239g-4cce-8dfb-5bb15861ff7b.html)
- [Printables: universal faucet adapter for garden hose](https://www.printables.com/@prolucker23/collections/1163894)
