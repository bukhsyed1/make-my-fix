import { cal, calV, circle, dimH, dimV, hidden, line, part, rect, svg, text } from './kit';

/** One diagram per part. Letters match the parameter letters in the part definition. */
const knobSide = (x: number, w: number, y: number, hgt: number) =>
  rect(x, y, w, hgt, 6) +
  Array.from({ length: 9 }, (_, i) => line(x + 8 + i * ((w - 16) / 8), y + 6, x + 8 + i * ((w - 16) / 8), y + hgt - 4, 'dg-line faint')).join('') +
  hidden(`M${x + w / 2 - 12},${y} L${x + w / 2 - 12},${y + hgt - 12} L${x + w / 2 + 12},${y + hgt - 12} L${x + w / 2 + 12},${y}`);

const D_SHAFT = part('M100,85.36 A40,40 0 1,0 100,154.64 Z');

export const DIAGRAMS: Record<string, () => string> = {
  'knob-d-shaft': () =>
    svg(
      'D-shaft: A shaft diameter, B flat-side width; knob: C diameter, D height',
      D_SHAFT + text(80, 205, 'Shaft end (look straight at it)') +
        cal(40, 120, 128, 28) +
        dimH(40, 120, 180, 'A', 160) +
        dimH(40, 100, 64, 'B', 85) +
        knobSide(220, 100, 72, 70) +
        dimH(220, 320, 170, 'C', 146) +
        dimV(72, 142, 340, 'D', 324) +
        text(270, 205, 'Knob (side view)'),
    ),
  'knob-splined': () =>
    svg(
      'Splined shaft: A diameter, B number of ridges; knob: C diameter, D height',
      `<g class="dg-part">${Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return `<circle cx="${80 + 37 * Math.cos(a)}" cy="${120 + 37 * Math.sin(a)}" r="4"/>`;
      }).join('')}<circle cx="80" cy="120" r="38"/></g>` +
        cal(40, 120, 128, 28) +
        dimH(40, 120, 182, 'A', 160) +
        `<g>${line(118, 92, 150, 70, 'dg-ext')}</g>` +
        text(176, 66, 'B = count', 'middle') +
        knobSide(220, 100, 72, 70) +
        dimH(220, 320, 170, 'C', 146) +
        dimV(72, 142, 340, 'D', 324) +
        text(80, 210, 'Shaft end: count the ridges'),
    ),
  'knob-round-grub': () =>
    svg(
      'Round shaft: A diameter; knob: C diameter, D height',
      circle(80, 120, 40) +
        cal(40, 120, 128, 28) +
        dimH(40, 120, 182, 'A', 160) +
        knobSide(200, 110, 72, 70) +
        `<g class="dg-line">${rect(306, 100, 18, 8, 1, 'dg-part accent')}</g>` +
        text(332, 96, 'M3 grub', 'start') +
        dimH(200, 310, 170, 'C', 146) +
        dimV(72, 142, 344, 'D', 324) +
        text(80, 210, 'Shaft end'),
    ),
  'shelf-pin': () =>
    svg(
      'Shelf pin: A hole diameter, B pin length, C rest length',
      rect(20, 40, 40, 150, 0, 'dg-wall') +
        text(40, 34, 'Cupboard side') +
        part('M60,96 L190,96 L190,118 L60,118 Z') +
        rect(190, 88, 60, 30, 4) +
        circle(150, 50, 18, 'dg-hole') +
        text(150, 24, 'Hole in the side') +
        cal(132, 168, 50, 6) +
        dimV(32, 68, 120, 'A', 136) +
        dimH(60, 190, 150, 'B', 118) +
        dimH(190, 250, 186, 'C', 118) +
        text(300, 105, 'shelf sits here', 'middle'),
    ),
  'cable-clip': () =>
    svg(
      'Cable clip: A cable diameter, B base width',
      `<path class="dg-part" d="M100,182 L260,182 L260,168 L222,168 A50,50 0 1 0 138,168 L100,168 Z"/>` +
        circle(180, 125, 34, 'dg-cable') +
        rect(150, 70, 60, 10, 0, 'dg-gap') +
        cal(146, 214, 125, 40) +
        dimH(146, 214, 125, 'A') +
        dimH(100, 260, 205, 'B', 184) +
        text(300, 120, 'cable', 'start'),
    ),
  'drawer-pull': () =>
    svg(
      'Drawer pull: A screw hole spacing, B how far it sticks out, C bar thickness',
      rect(20, 160, 320, 16, 0, 'dg-wall') +
        text(180, 200, 'Drawer front') +
        part('M70,160 L70,80 Q70,60 90,60 L270,60 Q290,60 290,80 L290,160 L274,160 L274,84 Q274,76 266,76 L94,76 Q86,76 86,84 L86,160 Z') +
        dimH(78, 282, 136, 'A', 160) +
        dimV(60, 160, 318, 'B', 292) +
        dimV(60, 76, 44, 'C', 70),
    ),
  spacer: () =>
    svg(
      'Spacer: A hole diameter, B outside diameter, C thickness',
      circle(100, 110, 64) + circle(100, 110, 22, 'dg-hole') + cal(78, 122, 110, 30) + dimH(78, 122, 110, 'A') + dimH(36, 164, 198, 'B', 176) + rect(240, 60, 26, 128, 3) + dimV(60, 188, 300, 'C') + text(253, 50, 'side') + text(100, 30 - 12, ''),
    ),
  'furniture-foot': () =>
    svg(
      'Leg cap: A leg width, B cap height',
      rect(130, 20, 100, 120, 0, 'dg-wall') +
        text(180, 70, 'leg') +
        part('M120,110 L240,110 L240,190 L120,190 Z M130,110 L130,180 L230,180 L230,110 Z') +
        cal(130, 230, 40, 12) +
        dimH(130, 230, 40, 'A') +
        dimV(110, 190, 270, 'B', 242),
    ),
  'desk-hook': () =>
    svg(
      'Desk hook: A edge thickness, B hook drop',
      rect(20, 70, 170, 40, 0, 'dg-wall') +
        text(90, 95, 'desk / shelf') +
        part('M180,62 L210,62 L210,190 L250,190 L250,170 L258,170 L258,198 L202,198 L202,70 L188,70 L188,92 L180,92 Z') +
        cal(180, 210, 70, 30) +
        dimV(70, 110, 150, 'A', 180) +
        dimV(70, 190, 300, 'B', 258),
    ),
  'l-bracket': () =>
    svg(
      'L-bracket: A leg length, B other leg length, C width, D screw hole',
      part('M60,40 L76,40 L76,164 L200,164 L200,180 L60,180 Z') +
        circle(140, 172, 5, 'dg-hole') +
        circle(68, 100, 5, 'dg-hole') +
        dimH(60, 200, 204, 'A', 182) +
        dimV(40, 180, 34, 'B', 58) +
        rect(250, 60, 60, 100, 2) +
        circle(280, 110, 10, 'dg-hole') +
        dimH(250, 310, 186, 'C', 162) +
        dimH(270, 290, 40, 'D', 98) +
        text(280, 30, 'leg, face on'),
    ),
  'vacuum-adapter': () =>
    svg(
      'Hose adapter: A end diameter, B other end diameter, C total length',
      part('M60,60 L150,60 L190,50 L300,50 L300,170 L190,170 L150,160 L60,160 Z') +
        hidden('M60,72 L150,72 L190,62 L300,62 M60,148 L150,148 L190,158 L300,158') +
        calV(60, 160, 40, 20) +
        dimV(60, 160, 44, 'A') +
        dimV(50, 170, 322, 'B', 302) +
        dimH(60, 300, 200, 'C', 172),
    ),
  'battery-cover': () =>
    svg(
      'Battery cover: A opening length, B opening width, C clip depth',
      rect(40, 40, 200, 120, 10, 'dg-wall') +
        rect(60, 60, 160, 80, 4, 'dg-hole') +
        text(140, 104, 'opening') +
        cal(60, 220, 60, 22) +
        dimH(60, 220, 184, 'A', 142) +
        dimV(60, 140, 262, 'B', 222) +
        part('M270,150 L340,150 L340,144 L280,144 L280,120 L276,116 L270,116 Z') +
        dimV(116, 150, 352, 'C') +
        text(305, 105, 'clip'),
    ),
  'fridge-foot': () =>
    svg(
      'Fridge foot (stem up): A stem diameter, B stem length, C pad diameter, D pad height',
      `<g class="dg-part">${rect(160, 40, 40, 110, 2)}${Array.from({ length: 11 }, (_, i) => line(160, 46 + i * 9.5, 200, 52 + i * 9.5, 'dg-line faint')).join('')}</g>` +
        part('M90,150 L270,150 Q276,150 276,156 L276,182 L84,182 L84,156 Q84,150 90,150 Z') +
        cal(160, 200, 92, 24) +
        dimH(160, 200, 92, 'A') +
        dimV(40, 150, 226, 'B', 202) +
        dimH(84, 276, 206, 'C', 184) +
        dimV(150, 182, 50, 'D', 82) +
        text(300, 60, 'stem screws', 'middle') +
        text(300, 74, 'into fridge', 'middle'),
    ),
  'appliance-dial': () =>
    svg(
      'Appliance dial: A shaft diameter, B dial diameter',
      circle(90, 120, 40) +
        cal(50, 130, 120, 30) +
        dimH(50, 130, 186, 'A', 162) +
        text(90, 210, 'shaft end') +
        circle(260, 110, 72) +
        rect(208, 98, 104, 24, 12, 'dg-part accent') +
        `<path class="dg-line" d="M300,104 L308,110 L300,116"/>` +
        dimH(188, 332, 204, 'B', 184),
    ),
  'dishwasher-clip': () =>
    svg(
      'Dishwasher clip: A wire diameter, B clip length, C wire spacing',
      circle(110, 100, 12, 'dg-cable') +
        circle(250, 100, 12, 'dg-cable') +
        part('M80,126 L280,126 L280,138 L80,138 Z M94,126 A18,18 0 1 1 126,126 Z M234,126 A18,18 0 1 1 266,126 Z') +
        cal(98, 122, 100, 40) +
        dimH(98, 122, 100, 'A') +
        dimH(110, 250, 170, 'C', 140) +
        text(180, 205, 'B = clip length, along the wires'),
    ),
  'fridge-shelf-clip': () =>
    svg(
      'Shelf clip: A shelf thickness, B clip width, C clip depth',
      rect(150, 96, 190, 18, 0, 'dg-glass') +
        text(260, 88, 'glass shelf') +
        part('M110,80 L250,80 L250,92 L124,92 L124,118 L250,118 L250,132 L110,132 Z') +
        cal(150, 150, 96, 96) +
        dimV(96, 114, 290, 'A', 252) +
        dimH(124, 250, 160, 'C', 134) +
        text(180, 205, 'B = clip width, along the shelf edge'),
    ),
  'blind-wand': () =>
    svg(
      'Blind wand: A length, B grip thickness',
      part('M30,104 L300,104 L300,116 L30,116 Z') +
        `<path class="dg-part" d="M300,110 m0,-14 a14,14 0 1 1 0,28 a14,14 0 1 1 0,-28 z M300,102 a8,8 0 1 0 0.01,0 z"/>` +
        dimH(30, 314, 160, 'A', 118) +
        dimV(104, 116, 60, 'B', 70) +
        text(300, 70, 'hook / eye'),
    ),
  'curtain-bracket': () =>
    svg(
      'Curtain bracket: A rod diameter, B distance from wall',
      rect(20, 20, 20, 180, 0, 'dg-wall') +
        text(30, 214, 'wall') +
        part('M40,40 L50,40 L50,92 L240,100 L240,118 L50,126 L50,178 L40,178 Z') +
        `<path class="dg-part" d="M214,104 A32,32 0 0 0 278,104 L270,104 A24,24 0 0 1 222,104 Z"/>` +
        circle(246, 92, 22, 'dg-cable') +
        cal(224, 268, 92, 50) +
        dimH(224, 268, 92, 'A') +
        dimH(40, 246, 196, 'B', 130),
    ),
  'pegboard-hook': () =>
    svg(
      'Pegboard hook: A board thickness, B hook length',
      rect(60, 20, 26, 190, 0, 'dg-wall') +
        circle(73, 60, 5, 'dg-hole') +
        circle(73, 112, 5, 'dg-hole') +
        part('M86,40 L96,40 L96,108 L300,108 L300,84 L310,84 L310,118 L86,118 Z M48,56 L86,56 L86,64 L56,64 L56,82 L48,82 Z') +
        dimH(60, 86, 200, 'A') +
        dimH(96, 310, 150, 'B', 120) +
        text(73, 14, 'pegboard'),
    ),
  hinge: () =>
    svg(
      'Hinge: A length along the pin, B leaf width, C pin diameter',
      rect(60, 50, 240, 60, 3) +
        rect(60, 110, 240, 60, 3) +
        `<g class="dg-part accent">${[0, 1, 2, 3, 4].map((i) => rect(60 + i * 48.5, 102, 46, 16, 6, 'dg-part accent')).join('')}</g>` +
        dimH(60, 300, 200, 'A', 172) +
        dimV(110, 170, 326, 'B', 302) +
        circle(30, 110, 8, 'dg-cable') +
        dimV(102, 118, 14, 'C'),
    ),
  'remote-back': () =>
    svg(
      'Remote back: A length, B width, C corner radius, D clips',
      rect(40, 50, 260, 110, 22) +
        rect(48, 58, 244, 94, 16, 'dg-hole') +
        rect(292, 92, 10, 26, 2, 'dg-part accent') +
        rect(38, 92, 10, 26, 2, 'dg-part accent') +
        cal(40, 300, 50, 18) +
        dimH(40, 300, 196, 'A', 162) +
        dimV(50, 160, 330, 'B', 302) +
        `<path class="dg-ext" d="M40,72 A22,22 0 0 1 62,50"/>` +
        text(30, 44, 'C') +
        text(320, 86, 'D clips', 'start'),
    ),
  'pi3-case': () =>
    svg(
      'Raspberry Pi 3 board: A length 85, B width 56, ports on the standard edges',
      rect(50, 40, 230, 150, 8, 'dg-board') +
        rect(268, 52, 40, 34, 2, 'dg-port') +
        rect(268, 98, 40, 30, 2, 'dg-port') +
        rect(268, 140, 40, 30, 2, 'dg-port') +
        rect(70, 184, 22, 10, 1, 'dg-port') +
        rect(120, 184, 40, 14, 1, 'dg-port') +
        circle(196, 190, 7, 'dg-port') +
        rect(66, 46, 140, 12, 1, 'dg-port faint') +
        [
          [60, 50],
          [218, 50],
          [60, 180],
          [218, 180],
        ]
          .map(([x, y]) => circle(x, y, 4, 'dg-hole'))
          .join('') +
        dimH(50, 280, 24, 'A') +
        dimV(40, 190, 28, 'B') +
        text(288, 214, 'USB / Ethernet'),
    ),
  'glide-pad': () =>
    svg(
      'Glide pad: A pad diameter, B thickness, C stem diameter',
      part('M70,140 L290,140 Q296,140 296,146 L296,166 L64,166 L64,146 Q64,140 70,140 Z') +
        `<g class="dg-part">${rect(164, 70, 32, 70, 2)}${[0, 1, 2, 3, 4].map((i) => line(164, 80 + i * 12, 196, 80 + i * 12, 'dg-line faint')).join('')}</g>` +
        cal(64, 296, 166, 196) +
        dimH(64, 296, 196, 'A') +
        dimV(140, 166, 320, 'B', 298) +
        dimH(164, 196, 50, 'C', 70),
    ),
  'corner-protector': () =>
    svg(
      'Corner protector: A panel thickness, B leg length, C corner radius',
      part('M60,60 L210,60 L60,210 Z') +
        `<path class="dg-wall" d="M76,76 L230,76 L230,230 L76,230 Z" opacity="0.5"/>` +
        dimH(60, 170, 40, 'B') +
        text(150, 150, 'panel') +
        rect(260, 60, 60, 120, 6) +
        rect(268, 90, 70, 60, 0, 'dg-wall') +
        dimV(90, 150, 346, 'A') +
        text(290, 200, 'side view') +
        text(70, 52, 'C = corner radius', 'start'),
    ),
  calibration: () =>
    svg(
      'Calibration plate: six holes and six pegs around the reference size A',
      rect(30, 50, 300, 120, 8) +
        [0, 1, 2, 3, 4, 5].map((i) => circle(60 + i * 48, 90, 9 + i * 0.8, 'dg-hole') + circle(60 + i * 48, 138, 9 - 2 + i * 0.8, 'dg-part accent') + text(60 + i * 48, 70, String(i + 1))).join('') +
        text(180, 200, 'Holes: smallest that slides on. Pegs: largest that goes in.'),
    ),
};

Object.assign(DIAGRAMS, {
  'dishwasher-wheel': () =>
    svg(
      'Dishwasher wheel: A axle diameter, B wheel diameter, C wheel width',
      circle(110, 105, 62) +
        circle(110, 105, 12, 'dg-hole') +
        dimH(98, 122, 30, 'A', 95) +
        dimH(48, 172, 196, 'B', 170) +
        rect(250, 43, 32, 124, 8) +
        hidden('M250,93 L282,93 M250,117 L282,117') +
        dimH(250, 282, 196, 'C', 170) +
        text(110, 216, 'Wheel face') +
        text(266, 216, 'Edge'),
    ),
  'bed-slat-holder': () =>
    svg(
      'Bed slat holder: A slat width, B slat thickness, C how far the slat goes in, D rail hole',
      rect(20, 96, 220, 16, 2, 'dg-part faint') +
        rect(196, 88, 64, 32, 3, 'dg-part accent') +
        rect(228, 128, 120, 50, 0, 'dg-wall') +
        rect(236, 128, 16, 26, 0, 'dg-hole') +
        rect(238, 120, 12, 26, 2, 'dg-part accent') +
        dimV(96, 112, 40, 'B', 60) +
        dimH(196, 240, 62, 'C', 88) +
        dimH(236, 252, 200, 'D', 150) +
        text(110, 84, 'Slat (side view)') +
        text(290, 196, 'Bed rail') +
        text(110, 140, 'A = slat width, across the face'),
    ),
  'tube-plug': () =>
    svg(
      'Tube plug: A inside size, C tube wall, D plug depth',
      rect(70, 84, 14, 116, 0, 'dg-wall') +
        rect(196, 84, 14, 116, 0, 'dg-wall') +
        rect(70, 66, 140, 18, 4, 'dg-part accent') +
        rect(86, 84, 108, 44, 2, 'dg-part accent') +
        dimH(84, 196, 160, 'A', 130) +
        dimH(196, 210, 40, 'C', 66) +
        dimV(84, 128, 250, 'D', 196) +
        text(140, 214, 'Tube end, cut open'),
    ),
  'zipper-pull': () =>
    svg(
      'Zipper pull: A gap under the bridge, B bridge thickness, C tab length',
      rect(120, 26, 110, 52, 12) +
        rect(155, 78, 40, 9, 0, 'dg-gap') +
        rect(150, 87, 50, 8, 2) +
        circle(175, 106, 9, 'dg-part accent') +
        circle(175, 106, 4, 'dg-hole') +
        rect(160, 112, 30, 86, 9, 'dg-part accent') +
        dimV(78, 87, 100, 'A', 155) +
        dimV(87, 95, 250, 'B', 200) +
        dimV(112, 198, 290, 'C', 190) +
        text(175, 20, 'Zip slider'),
    ),
  'strap-buckle': () =>
    svg(
      'Buckle: A strap width, B strap thickness',
      rect(10, 88, 60, 46, 0, 'dg-cable') +
        rect(66, 72, 110, 78, 10) +
        rect(176, 82, 84, 58, 6, 'dg-part accent') +
        rect(256, 88, 94, 46, 0, 'dg-cable') +
        dimV(88, 134, 330, 'A', 300) +
        text(120, 60, 'Female') +
        text(218, 60, 'Male') +
        text(180, 196, 'B = how thick the strap is'),
    ),
  'shower-holder': () =>
    svg(
      'Shower holder from above: A rail diameter, B handle diameter',
      circle(100, 104, 40) +
        circle(100, 104, 28, 'dg-port') +
        rect(132, 94, 40, 20, 0) +
        circle(220, 104, 48) +
        circle(220, 104, 34, 'dg-hole') +
        circle(220, 104, 30, 'dg-cable') +
        dimH(72, 128, 190, 'A', 132) +
        dimH(190, 250, 30, 'B', 74) +
        text(100, 214, 'Rail') +
        text(220, 214, 'Shower handle') +
        text(300, 60, 'C = height', 'start'),
    ),
  'window-crank': () =>
    svg(
      'Window crank: A shaft diameter, B number of teeth, C arm length, D hub height',
      rect(72, 34, 20, 66, 2, 'dg-port') +
        rect(62, 92, 40, 62, 5) +
        hidden('M72,100 L72,146 M92,100 L92,146') +
        rect(62, 142, 210, 14, 7) +
        rect(250, 156, 22, 44, 7, 'dg-part accent') +
        dimH(72, 92, 22, 'A', 34) +
        dimV(92, 156, 36, 'D', 62) +
        dimH(82, 261, 212, 'C', 156) +
        text(160, 70, 'B = count the teeth on the shaft', 'start'),
    ),
  'hose-adapter': () =>
    svg(
      'Hose adapter: tap thread from the list, A hose inside diameter, B barb length',
      rect(70, 10, 60, 62, 4, 'dg-port') +
        Array.from({ length: 5 }, (_, i) => line(70, 30 + i * 8, 130, 34 + i * 8, 'dg-line faint')).join('') +
        rect(58, 66, 84, 40, 5, 'dg-part accent') +
        part('M86,106 L114,106 L114,186 L86,186 Z') +
        rect(80, 140, 40, 70, 6, 'dg-cable') +
        dimH(86, 114, 120, 'A', 140) +
        dimV(106, 186, 200, 'B', 114) +
        text(240, 40, 'Tap or spout', 'start') +
        text(240, 200, 'Hose', 'start'),
    ),
});

export function diagramFor(id: string): string {
  return (DIAGRAMS[id] ?? (() => svg('No diagram', text(180, 110, 'Measure the part')))).call(null);
}
