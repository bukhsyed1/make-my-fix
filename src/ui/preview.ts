import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { GeometryResult, MeshBody } from '../core/types';
import { h } from './dom';
import { fmtLen } from './units';

const BODY_COLORS = [0xf2a23a, 0x5aa9e6, 0x8bc34a, 0xd884e0];

type LabelSpot = { x: number; y: number; bw: number; bh: number };
const LABEL_GAP = 4;

/** Nudge centred labels apart so none overlap, then keep them inside the w x h viewer. */
export function spreadLabels(spots: LabelSpot[], w: number, h: number) {
  const clamp = (s: LabelSpot) => {
    s.x = Math.min(Math.max(s.x, s.bw / 2 + LABEL_GAP), Math.max(s.bw / 2 + LABEL_GAP, w - s.bw / 2 - LABEL_GAP));
    s.y = Math.min(Math.max(s.y, s.bh / 2 + LABEL_GAP), Math.max(s.bh / 2 + LABEL_GAP, h - s.bh / 2 - LABEL_GAP));
  };
  spots.forEach(clamp);
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const a = spots[i];
        const b = spots[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const ox = (a.bw + b.bw) / 2 + LABEL_GAP - Math.abs(dx);
        const oy = (a.bh + b.bh) / 2 + LABEL_GAP - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        // Labels are wide and short, so separating vertically is usually the smaller move.
        if (oy <= ox) {
          const s = (dy >= 0 ? 1 : -1) * (oy / 2 + 0.5);
          a.y -= s;
          b.y += s;
        } else {
          const s = (dx >= 0 ? 1 : -1) * (ox / 2 + 0.5);
          a.x -= s;
          b.x += s;
        }
        clamp(a);
        clamp(b);
      }
    }
    if (!moved) break;
  }
}

function cssColor(name: string, fallback: string): THREE.Color {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  try {
    return new THREE.Color(v || fallback);
  } catch {
    return new THREE.Color(fallback);
  }
}

export function bodyGeometry(b: MeshBody): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(b.positions, 3));
  g.setIndex(new THREE.BufferAttribute(b.indices, 1));
  return toCreasedNormals(g, Math.PI / 7);
}

/**
 * Preview only: renders the mesh the worker returned. It never builds geometry itself, so what
 * you see is exactly what exports.
 */
export class Preview {
  readonly el: HTMLElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(35, 1, 0.5, 5000);
  private controls: OrbitControls | null = null;
  private group = new THREE.Group();
  private grid: THREE.GridHelper | null = null;
  private bboxLines: THREE.LineSegments | null = null;
  private labels: HTMLElement[] = [];
  private overlay: HTMLElement;
  private status: HTMLElement;
  private canvasHost: HTMLElement;
  private wireframe = false;
  private showDims = true;
  private result: GeometryResult | null = null;
  private ro: ResizeObserver | null = null;
  private frame = 0;
  private framedKey = '';

  constructor() {
    this.canvasHost = h('div', { class: 'viewer-canvas' });
    this.overlay = h('div', { class: 'viewer-overlay', 'aria-hidden': 'true' });
    this.status = h('div', { class: 'viewer-status', role: 'status' }, 'Loading the 3D engine...');
    const btn = (label: string, title: string, fn: () => void, pressed?: () => boolean) => {
      const b = h('button', { class: 'chip', type: 'button', title, onclick: () => { fn(); if (pressed) b.setAttribute('aria-pressed', String(pressed())); } }, label);
      if (pressed) b.setAttribute('aria-pressed', String(pressed()));
      return b;
    };
    const tools = h(
      'div',
      { class: 'viewer-tools', role: 'toolbar', 'aria-label': '3D view controls' },
      btn('3D', 'Angled view', () => this.view('iso')),
      btn('Front', 'Front view', () => this.view('front')),
      btn('Top', 'Top view', () => this.view('top')),
      btn('+', 'Zoom in', () => this.zoom(0.8)),
      btn('−', 'Zoom out', () => this.zoom(1.25)),
      btn('Wireframe', 'Show the triangle mesh', () => this.setWireframe(!this.wireframe), () => this.wireframe),
      btn('Sizes', 'Show overall size', () => this.setDims(!this.showDims), () => this.showDims),
    );
    this.el = h('div', { class: 'viewer' }, this.canvasHost, this.overlay, this.status, tools);
    this.scene.add(this.group);
    this.camera.up.set(0, 0, 1);
    this.init();
  }

  private init() {
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      this.status.textContent = 'Your browser could not start 3D graphics. You can still download the files.';
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.canvasHost.appendChild(this.renderer.domElement);
    this.renderer.domElement.setAttribute('aria-label', '3D preview of the part. Drag to orbit, scroll or pinch to zoom.');
    this.renderer.domElement.setAttribute('role', 'img');
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.addEventListener('change', () => this.request());
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(1, -1.5, 2);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    fill.position.set(-2, 1, 0.5);
    this.scene.add(fill);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvasHost);
  }

  setStatus(text: string | null, kind: 'info' | 'error' = 'info') {
    this.status.textContent = text ?? '';
    this.status.className = `viewer-status ${kind}${text ? '' : ' hidden'}`;
  }

  /** Show a generated result. `frameKey` changes = re-fit the camera (new part / coupon). */
  show(result: GeometryResult, frameKey: string) {
    this.result = result;
    for (const c of [...this.group.children]) {
      this.group.remove(c);
      (c as THREE.Mesh).geometry?.dispose();
    }
    result.bodies.forEach((b, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: BODY_COLORS[i % BODY_COLORS.length], roughness: 0.55, metalness: 0.05, wireframe: this.wireframe });
      const mesh = new THREE.Mesh(bodyGeometry(b), mat);
      this.group.add(mesh);
    });
    this.updateGrid();
    this.updateBbox();
    if (frameKey !== this.framedKey) {
      this.framedKey = frameKey;
      this.view('iso');
    }
    this.setStatus(null);
    this.request();
  }

  private updateGrid() {
    if (!this.result) return;
    const { min, max } = this.result.bbox;
    const size = Math.max(max[0] - min[0], max[1] - min[1], 20);
    const span = Math.ceil((size * 1.6) / 10) * 10;
    if (this.grid) {
      this.scene.remove(this.grid);
      this.grid.geometry.dispose();
    }
    this.grid = new THREE.GridHelper(span, span / 5, cssColor('--grid-strong', '#888'), cssColor('--grid', '#ccc'));
    this.grid.rotation.x = Math.PI / 2;
    this.grid.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, 0);
    this.scene.add(this.grid);
  }

  private updateBbox() {
    if (this.bboxLines) {
      this.scene.remove(this.bboxLines);
      this.bboxLines.geometry.dispose();
    }
    if (!this.result) return;
    const { min, max } = this.result.bbox;
    const box = new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
    const helper = new THREE.Box3Helper(box, cssColor('--accent', '#e07b00'));
    this.bboxLines = helper;
    helper.visible = this.showDims;
    this.scene.add(helper);
    this.labels.forEach((l) => l.remove());
    this.labels = [0, 1, 2].map((axis) => {
      const size = max[axis] - min[axis];
      const l = h('span', { class: 'dim-label' }, `${['W', 'D', 'H'][axis]} ${fmtLen(size, 1)}`);
      this.overlay.appendChild(l);
      return l;
    });
    this.overlay.style.display = this.showDims ? '' : 'none';
  }

  setWireframe(on: boolean) {
    this.wireframe = on;
    this.group.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshStandardMaterial).wireframe = on));
    this.request();
  }
  setDims(on: boolean) {
    this.showDims = on;
    if (this.bboxLines) this.bboxLines.visible = on;
    this.overlay.style.display = on ? '' : 'none';
    this.request();
  }

  view(kind: 'iso' | 'front' | 'top') {
    if (!this.result || !this.controls) return;
    const { min, max } = this.result.bbox;
    const c = new THREE.Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    const r = Math.max(10, new THREE.Vector3(max[0] - min[0], max[1] - min[1], max[2] - min[2]).length() / 2);
    const dist = r / Math.sin((this.camera.fov * Math.PI) / 360) * 1.15;
    const dir = kind === 'top' ? new THREE.Vector3(0, -0.001, 1) : kind === 'front' ? new THREE.Vector3(0, -1, 0.0) : new THREE.Vector3(0.75, -1, 0.7);
    dir.normalize();
    this.camera.position.copy(c.clone().add(dir.multiplyScalar(dist)));
    this.camera.near = dist / 100;
    this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(c);
    this.controls.update();
    this.request();
  }

  zoom(f: number) {
    if (!this.controls) return;
    const t = this.controls.target;
    this.camera.position.sub(t).multiplyScalar(f).add(t);
    this.controls.update();
    this.request();
  }

  private resize() {
    if (!this.renderer) return;
    const w = this.canvasHost.clientWidth;
    const hgt = this.canvasHost.clientHeight;
    if (!w || !hgt) return;
    this.renderer.setSize(w, hgt, false);
    this.camera.aspect = w / hgt;
    this.camera.updateProjectionMatrix();
    this.request();
  }

  private request() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
    });
  }

  private render() {
    if (!this.renderer) return;
    this.renderer.render(this.scene, this.camera);
    if (this.result && this.showDims) {
      const { min, max } = this.result.bbox;
      const mid = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
      const anchors = [new THREE.Vector3(mid[0], min[1], min[2]), new THREE.Vector3(max[0], mid[1], min[2]), new THREE.Vector3(max[0], min[1], mid[2])];
      const w = this.canvasHost.clientWidth;
      const hh = this.canvasHost.clientHeight;
      const spots = anchors.map((a, i) => {
        const p = a.clone().project(this.camera);
        const l = this.labels[i];
        return { l, x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * hh, bw: l?.offsetWidth ?? 0, bh: l?.offsetHeight ?? 0, shown: p.z < 1 };
      });
      const tools = this.overlay.parentElement?.querySelector<HTMLElement>('.viewer-tools');
      const usableH = tools ? Math.max(hh / 2, hh - tools.offsetHeight - 14) : hh;
      spreadLabels(spots.filter((s) => s.l && s.shown), w, usableH);
      for (const s of spots) {
        if (!s.l) continue;
        s.l.style.left = `${s.x}px`;
        s.l.style.top = `${s.y}px`;
        s.l.style.visibility = s.shown ? 'visible' : 'hidden';
      }
    }
  }

  dispose() {
    this.ro?.disconnect();
    this.controls?.dispose();
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.renderer = null;
  }
}

/** Off-screen renderer for library thumbnails (rendered locally from the default mesh). */
let thumbRenderer: THREE.WebGLRenderer | null = null;
export function renderThumbnail(result: GeometryResult, size = 220): string | null {
  try {
    thumbRenderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    return null;
  }
  thumbRenderer.setSize(size, size, false);
  thumbRenderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(1, -1.5, 2);
  scene.add(key);
  const geos: THREE.BufferGeometry[] = [];
  result.bodies.forEach((b, i) => {
    const g = bodyGeometry(b);
    geos.push(g);
    scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: BODY_COLORS[i % BODY_COLORS.length], roughness: 0.5 })));
  });
  const { min, max } = result.bbox;
  const c = new THREE.Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  const r = new THREE.Vector3(max[0] - min[0], max[1] - min[1], max[2] - min[2]).length() / 2;
  const cam = new THREE.PerspectiveCamera(30, 1, r / 50, r * 50);
  cam.up.set(0, 0, 1);
  const dist = (r / Math.sin((30 * Math.PI) / 360)) * 1.02;
  cam.position.copy(c.clone().add(new THREE.Vector3(0.75, -1, 0.75).normalize().multiplyScalar(dist)));
  cam.lookAt(c);
  thumbRenderer.render(scene, cam);
  const url = thumbRenderer.domElement.toDataURL('image/webp', 0.85);
  geos.forEach((g) => g.dispose());
  return url;
}
