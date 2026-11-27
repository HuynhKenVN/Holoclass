// Ánh Sáng Gấp Bốn — dựng lớp hình học và vẽ vật thể 3D thật của HoloClass.
import * as THREE from 'three';
import { taoDanhSachVatThe, latNhan } from './vat-the.js';

// ---------- Lớp hình học ----------
const W = 1240;
const H = 1754;
const CX = 620;
const CY = 620;
const R = 470; // nửa cạnh hình vuông ngoài (đáy kim tự tháp)
const r = 108; // nửa cạnh ô vuông trống ở tâm (đỉnh)
const LE = 64; // lề khung

const LAM = '#5fd6ff';
const HP = '#f2b45a';
const svg = document.getElementById('hinh-hoc');
const ns = 'http://www.w3.org/2000/svg';
const ve = (tag, attrs, cha = svg) => {
  const el = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  cha.appendChild(el);
  return el;
};
const f = (x) => Math.round(x * 2) / 2; // làm tròn nửa điểm ảnh cho nét sắc

// Lưới điểm rất mờ
const pat = ve('pattern', { id: 'luoi', width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, ve('defs', {}));
ve('circle', { cx: 12, cy: 12, r: 0.8, fill: LAM, 'fill-opacity': 0.13 }, pat);
ve('rect', { x: LE, y: LE, width: W - 2 * LE, height: H - 2 * LE, fill: 'url(#luoi)' });

// Khung ngoài và vạch chia độ
ve('rect', { x: LE + 0.5, y: LE + 0.5, width: W - 2 * LE - 1, height: H - 2 * LE - 1, fill: 'none', stroke: LAM, 'stroke-opacity': 0.28, 'stroke-width': 1 });
const vach = ve('g', { stroke: LAM, 'stroke-width': 1 });
const chuSo = ve('g', { fill: LAM, 'fill-opacity': 0.4, 'font-family': 'Plex Mono', 'font-size': 8.5, 'letter-spacing': 1 });
for (let x = LE; x <= W - LE; x += 8) {
  const i = x - LE;
  const dai = i % 200 === 0 ? 16 : i % 40 === 0 ? 9 : 4;
  const mo = i % 200 === 0 ? 0.55 : i % 40 === 0 ? 0.35 : 0.18;
  ve('line', { x1: f(x) + 0.5, y1: LE, x2: f(x) + 0.5, y2: LE + dai, 'stroke-opacity': mo }, vach);
  ve('line', { x1: f(x) + 0.5, y1: H - LE, x2: f(x) + 0.5, y2: H - LE - dai, 'stroke-opacity': mo }, vach);
  if (i % 200 === 0 && i > 0 && x < W - LE) {
    const t = ve('text', { x: x + 4, y: LE + 24 }, chuSo);
    t.textContent = String(i).padStart(4, '0');
  }
}
for (let y = LE; y <= H - LE; y += 8) {
  const i = y - LE;
  const dai = i % 200 === 0 ? 16 : i % 40 === 0 ? 9 : 4;
  const mo = i % 200 === 0 ? 0.55 : i % 40 === 0 ? 0.35 : 0.18;
  ve('line', { x1: LE, y1: f(y) + 0.5, x2: LE + dai, y2: f(y) + 0.5, 'stroke-opacity': mo }, vach);
  ve('line', { x1: W - LE, y1: f(y) + 0.5, x2: W - LE - dai, y2: f(y) + 0.5, 'stroke-opacity': mo }, vach);
}

// Hình vuông đồng tâm giữa đỉnh và đáy: dày dần ra ngoài
const dongTam = ve('g', { fill: 'none', stroke: LAM, 'stroke-width': 1 });
const SO = 22;
for (let k = 1; k < SO; k++) {
  const s = r + ((R - r) * k) / SO;
  ve('rect', { x: f(CX - s) + 0.5, y: f(CY - s) + 0.5, width: 2 * s, height: 2 * s, 'stroke-opacity': (0.035 + 0.1 * (k / SO)).toFixed(3) }, dongTam);
}
// Đáy và đỉnh
ve('rect', { x: CX - R + 0.5, y: CY - R + 0.5, width: 2 * R - 1, height: 2 * R - 1, fill: 'none', stroke: LAM, 'stroke-opacity': 0.62, 'stroke-width': 1.2 });
ve('rect', { x: CX - r + 0.5, y: CY - r + 0.5, width: 2 * r - 1, height: 2 * r - 1, fill: '#020509', stroke: HP, 'stroke-opacity': 0.75, 'stroke-width': 1 });
// Bốn đường chéo = bốn tấm nhựa nghiêng 45°
const cheo = ve('g', { stroke: LAM, 'stroke-opacity': 0.5, 'stroke-width': 1 });
for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
  ve('line', { x1: CX + sx * R, y1: CY + sy * R, x2: CX + sx * r, y2: CY + sy * r }, cheo);
  // dấu chữ thập nhỏ ở góc đáy
  ve('line', { x1: CX + sx * R - 9, y1: CY + sy * R, x2: CX + sx * R + 9, y2: CY + sy * R, 'stroke-opacity': 0.8 }, cheo);
  ve('line', { x1: CX + sx * R, y1: CY + sy * R - 9, x2: CX + sx * R, y2: CY + sy * R + 9, 'stroke-opacity': 0.8 }, cheo);
}
// Cung đánh dấu 45° ở góc dưới phải
const goc = ve('g', { fill: 'none', stroke: HP, 'stroke-opacity': 0.8, 'stroke-width': 1 });
const rc = 46;
const gx = CX + R;
const gy = CY + R;
ve('path', { d: `M ${gx - rc} ${gy} A ${rc} ${rc} 0 0 1 ${gx - rc * Math.SQRT1_2} ${gy - rc * Math.SQRT1_2}` }, goc);
const t45 = ve('text', { x: gx - rc - 34, y: gy - 12, fill: HP, 'fill-opacity': 0.85, stroke: 'none', 'font-family': 'Plex Mono', 'font-size': 11, 'letter-spacing': 1.5 }, goc);
t45.textContent = '45°';

// Tâm: điểm hổ phách + chữ thập
const tam = ve('g', { stroke: HP, 'stroke-opacity': 0.7, 'stroke-width': 1 });
ve('line', { x1: CX - 22, y1: CY + 0.5, x2: CX - 8, y2: CY + 0.5 }, tam);
ve('line', { x1: CX + 8, y1: CY + 0.5, x2: CX + 22, y2: CY + 0.5 }, tam);
ve('line', { x1: CX + 0.5, y1: CY - 22, x2: CX + 0.5, y2: CY - 8 }, tam);
ve('line', { x1: CX + 0.5, y1: CY + 8, x2: CX + 0.5, y2: CY + 22 }, tam);
ve('circle', { cx: CX + 0.5, cy: CY + 0.5, r: 2.6, fill: HP, stroke: 'none' });

// ---------- Vật thể 3D ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);

function chup(v, { kich = 900, t = 2, e = 0, xoayX = 0.12, xoayY = -0.45, cao = 0.3, kc = 8.6, truoc } = {}) {
  renderer.setSize(kich, kich);
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const denTren = new THREE.DirectionalLight(0xffffff, 0.6);
  denTren.position.set(0, 5, 0);
  scene.add(denTren);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const denDau = new THREE.DirectionalLight(0xffffff, 1.3);
  denDau.position.set(0.6, 1, 0);
  cam.add(denDau);
  scene.add(cam);
  const giaDo = new THREE.Group();
  giaDo.rotation.set(xoayX, xoayY, 0);
  scene.add(giaDo);
  giaDo.add(v.group);
  v.group.visible = true;
  truoc?.(v);
  const BUOC = 80;
  for (let i = 0; i <= BUOC; i++) {
    const ti = (t * i) / BUOC;
    for (const p of v.parts) {
      const h = typeof p.home === 'function' ? p.home(ti) : p.home;
      const a = typeof p.away === 'function' ? p.away(ti) : p.away;
      p.obj.position.lerpVectors(h, a, e);
    }
    v.capNhat?.(ti, e);
  }
  cam.position.set(0, cao, 1).normalize().multiplyScalar(kc);
  cam.lookAt(0, 0, 0);
  latNhan(false);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL('image/png');
  giaDo.remove(v.group);
  return url;
}

const [matTroi, dna, nuiLua, nguyenTu, hinhChop, tim, mayPhat] = taoDanhSachVatThe();

// Bốn góc nhìn của cùng một quả tim (bỏ màng ngoài, lộ mạch vành)
const YAW = { truoc: 0, phai: -Math.PI / 2, sau: Math.PI, trai: Math.PI / 2 };
let lan = 0;
for (const img of document.querySelectorAll('[data-goc]')) {
  img.src = chup(tim, { t: 0.3, xoayY: YAW[img.dataset.goc], kc: 7.6, truoc: (v) => lan++ === 0 && v.phim('Digit1') });
}

// Dải mẫu vật
const anh = {
  0: chup(matTroi, { t: 4, xoayX: 0.35, kich: 400 }),
  1: chup(dna, { e: 0.35, xoayY: 0.2, kich: 400 }),
  2: chup(nuiLua, { t: 3, e: 0.45, xoayY: -0.5, kich: 400 }),
  3: chup(nguyenTu, { t: 1.3, e: 0.25, kich: 400 }),
  4: chup(hinhChop, { xoayY: -0.55, kich: 400 }),
  5: chup(tim, { t: 0.5, xoayY: -0.3, kich: 400, truoc: (v) => { v.phim('Digit2'); v.phim('Digit3'); } }),
  6: chup(mayPhat, { t: 0.65, xoayY: -0.35, kc: 9.2, kich: 400 }),
};
for (const img of document.querySelectorAll('[data-vat]')) img.src = anh[img.dataset.vat];

document.fonts.ready.then(() => (document.body.dataset.xong = '1'));
