// Hiện Diện — dựng cảnh lớp học và vẽ vật thể 3D thật của HoloClass.
import * as THREE from 'three';
import { taoDanhSachVatThe, latNhan } from './vat-the.js';

const ns = 'http://www.w3.org/2000/svg';
const ve = (cha, tag, attrs = {}) => {
  const el = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  cha.appendChild(el);
  return el;
};
// Số ngẫu nhiên có hạt giống: lần nào xuất cũng ra cùng một hình
let hat = 20261112;
const ngauNhien = () => {
  hat = (hat + 0x6d2b79f5) | 0;
  let t = Math.imul(hat ^ (hat >>> 15), 1 | hat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const LAM = '#63d8ff';
const CX = 620;
const DAY_Y = 1052; // mặt trên chân đế

// ================= Lớp sau =================
const sau = document.getElementById('canh-sau');
const defs = ve(sau, 'defs');
const gradDoc = (id, stops, x2 = 0, y2 = 1, extra = {}) => {
  const g = ve(defs, 'linearGradient', { id, x1: 0, y1: 0, x2, y2, ...extra });
  for (const [o, c, a] of stops) ve(g, 'stop', { offset: o, 'stop-color': c, 'stop-opacity': a });
};
const gradTron = (id, stops) => {
  const g = ve(defs, 'radialGradient', { id });
  for (const [o, c, a] of stops) ve(g, 'stop', { offset: o, 'stop-color': c, 'stop-opacity': a });
};
gradDoc('luong', [[0, LAM, 0], [0.55, LAM, 0.12], [1, '#a8ecff', 0.42]]);
gradDoc('loi', [[0, LAM, 0], [1, '#d4f6ff', 0.32]]);
gradTron('sang-san', [[0, LAM, 0.32], [0.5, LAM, 0.08], [1, LAM, 0]]);
gradTron('mat-den', [[0, '#e9fbff', 0.95], [0.45, LAM, 0.7], [1, LAM, 0]]);
gradDoc('kim-loai', [[0, '#1d3247', 1], [0.5, '#0b1724', 1], [1, '#16283a', 1]], 1, 0);
const mo = ve(defs, 'filter', { id: 'mo', x: '-30%', y: '-30%', width: '160%', height: '160%' });
ve(mo, 'feGaussianBlur', { stdDeviation: 7 });
const clipSan = ve(defs, 'clipPath', { id: 'cat-san' });
ve(clipSan, 'rect', { x: 0, y: DAY_Y + 12, width: 1240, height: 260 });

// Sàn lớp học: lưới phối cảnh chìm dần
const san = ve(sau, 'g', { 'clip-path': 'url(#cat-san)', stroke: LAM, 'stroke-width': 1 });
for (let k = 0; ; k++) {
  const y = DAY_Y + 14 + 9 * Math.pow(k, 1.65);
  if (y > 1320) break;
  ve(san, 'line', { x1: 0, y1: y, x2: 1240, y2: y, 'stroke-opacity': (0.04 + k * 0.006).toFixed(3) });
}
for (let x = -900; x <= 2140; x += 110) {
  ve(san, 'line', { x1: CX, y1: 960, x2: x, y2: 1330, 'stroke-opacity': 0.06 });
}
ve(sau, 'ellipse', { cx: CX, cy: DAY_Y + 40, rx: 430, ry: 70, fill: 'url(#sang-san)' });

// Luồng sáng chiếu lên
ve(sau, 'polygon', { points: `${CX - 138},${DAY_Y} ${CX + 138},${DAY_Y} ${CX + 335},420 ${CX - 335},420`, fill: 'url(#luong)', filter: 'url(#mo)' });
ve(sau, 'polygon', { points: `${CX - 70},${DAY_Y} ${CX + 70},${DAY_Y} ${CX + 150},600 ${CX - 150},600`, fill: 'url(#loi)', filter: 'url(#mo)' });

// Hạt sáng bay lên theo luồng
const hatSang = ve(sau, 'g', { fill: '#bff0ff' });
for (let i = 0; i < 190; i++) {
  const y = 440 + ngauNhien() * (DAY_Y - 450);
  const nuaRong = 130 + ((DAY_Y - y) / (DAY_Y - 420)) * 195;
  const x = CX + (ngauNhien() * 2 - 1) * nuaRong * Math.sqrt(ngauNhien());
  const gan = (y - 440) / (DAY_Y - 440);
  ve(hatSang, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.7 + ngauNhien() * 1.6).toFixed(2), 'fill-opacity': (0.12 + gan * 0.55 * ngauNhien() + 0.1).toFixed(2) });
}

// Chân đế máy chiếu
ve(sau, 'ellipse', { cx: CX, cy: DAY_Y + 46, rx: 190, ry: 26, fill: '#000', 'fill-opacity': 0.55 });
ve(sau, 'ellipse', { cx: CX, cy: DAY_Y + 32, rx: 150, ry: 30, fill: 'url(#kim-loai)' });
ve(sau, 'rect', { x: CX - 150, y: DAY_Y, width: 300, height: 32, fill: 'url(#kim-loai)' });
ve(sau, 'ellipse', { cx: CX, cy: DAY_Y, rx: 150, ry: 30, fill: '#0d1c2b', stroke: LAM, 'stroke-opacity': 0.75, 'stroke-width': 1.5 });
ve(sau, 'ellipse', { cx: CX, cy: DAY_Y, rx: 112, ry: 21, fill: 'url(#mat-den)' });
ve(sau, 'path', { d: `M ${CX - 150} ${DAY_Y + 32} A 150 30 0 0 0 ${CX + 150} ${DAY_Y + 32}`, fill: 'none', stroke: LAM, 'stroke-opacity': 0.25, 'stroke-width': 1 });

// ================= Lớp trước =================
const truoc = document.getElementById('canh-truoc');
const defs2 = ve(truoc, 'defs');
const gNguoi = ve(defs2, 'linearGradient', { id: 'nguoi', x1: 0, y1: 0, x2: 0, y2: 1 });
ve(gNguoi, 'stop', { offset: 0, 'stop-color': '#12263a' });
ve(gNguoi, 'stop', { offset: 1, 'stop-color': '#03070d' });
const gPhai = ve(defs2, 'linearGradient', { id: 'phai-mo', x1: 0, y1: 0, x2: 0, y2: 1 });
ve(gPhai, 'stop', { offset: 0, 'stop-color': '#03070d', 'stop-opacity': 0 });
ve(gPhai, 'stop', { offset: 1, 'stop-color': '#03070d', 'stop-opacity': 1 });
const phatSang = ve(defs2, 'filter', { id: 'phat-sang', x: '-50%', y: '-50%', width: '200%', height: '200%' });
ve(phatSang, 'feGaussianBlur', { stdDeviation: 3, result: 'b' });
const gop = ve(phatSang, 'feMerge');
ve(gop, 'feMergeNode', { in: 'b' });
ve(gop, 'feMergeNode', { in: 'SourceGraphic' });

const DAY_NGUOI = 1320;
// Học sinh nhìn từ phía sau, viền sáng do hologram hắt xuống
function hocSinh(cx, cy, r, sang = 0.38) {
  const g = ve(truoc, 'g');
  const vai = `M ${cx - 2.4 * r} ${DAY_NGUOI} C ${cx - 2.4 * r} ${cy + 1.55 * r}, ${cx - 1.45 * r} ${cy + 1.18 * r}, ${cx} ${cy + 1.18 * r} C ${cx + 1.45 * r} ${cy + 1.18 * r}, ${cx + 2.4 * r} ${cy + 1.55 * r}, ${cx + 2.4 * r} ${DAY_NGUOI} Z`;
  ve(g, 'path', { d: vai, fill: 'url(#nguoi)' });
  ve(g, 'ellipse', { cx, cy, rx: r * 0.92, ry: r, fill: 'url(#nguoi)' });
  ve(g, 'path', { d: `M ${cx - 0.85 * r} ${cy - 0.35 * r} A ${0.92 * r} ${r} 0 0 1 ${cx + 0.85 * r} ${cy - 0.35 * r}`, fill: 'none', stroke: LAM, 'stroke-opacity': sang, 'stroke-width': 1.6 });
  ve(g, 'path', { d: `M ${cx - 1.9 * r} ${cy + 1.45 * r} C ${cx - 1.2 * r} ${cy + 1.2 * r}, ${cx - 0.6 * r} ${cy + 1.18 * r}, ${cx - 0.3 * r} ${cy + 1.18 * r}`, fill: 'none', stroke: LAM, 'stroke-opacity': sang * 0.7, 'stroke-width': 1.2 });
  ve(g, 'path', { d: `M ${cx + 1.9 * r} ${cy + 1.45 * r} C ${cx + 1.2 * r} ${cy + 1.2 * r}, ${cx + 0.6 * r} ${cy + 1.18 * r}, ${cx + 0.3 * r} ${cy + 1.18 * r}`, fill: 'none', stroke: LAM, 'stroke-opacity': sang * 0.7, 'stroke-width': 1.2 });
}
hocSinh(395, 1168, 42, 0.32);
hocSinh(845, 1168, 42, 0.32);
hocSinh(205, 1196, 60, 0.42);

hocSinh(1035, 1196, 60, 0.42);

// Bàn tay lơ lửng: 21 điểm khớp nối thành chòm sao, đang chụm ngón cái + trỏ
const CO_TAY = [985, 905];
const DIEM = [
  [985, 905], [945, 880], [912, 850], [888, 822], [866, 798],
  [935, 815], [905, 778], [880, 770], [864, 790],
  [958, 805], [935, 760], [918, 730], [905, 705],
  [978, 812], [962, 770], [950, 742], [940, 720],
  [995, 828], [987, 795], [980, 772], [974, 752],
].map(([x, y]) => [CO_TAY[0] + (x - CO_TAY[0]) * 1.25, CO_TAY[1] + (y - CO_TAY[1]) * 1.25]);
const NOI = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const xuong = ve(truoc, 'g', { filter: 'url(#phat-sang)' });
for (const [a, b] of NOI) {
  ve(xuong, 'line', { x1: DIEM[a][0], y1: DIEM[a][1], x2: DIEM[b][0], y2: DIEM[b][1], stroke: LAM, 'stroke-width': 2, 'stroke-opacity': 0.9, 'stroke-linecap': 'round' });
}
for (const [x, y] of DIEM) ve(xuong, 'circle', { cx: x, cy: y, r: 3.6, fill: '#fff' });

// Điểm chụm + vòng cung "xoay"
const chum = [(DIEM[4][0] + DIEM[8][0]) / 2, (DIEM[4][1] + DIEM[8][1]) / 2];
ve(truoc, 'circle', { cx: chum[0], cy: chum[1], r: 13, fill: 'none', stroke: '#f2b45a', 'stroke-width': 1.5, 'stroke-opacity': 0.9 });
ve(truoc, 'circle', { cx: chum[0], cy: chum[1], r: 24, fill: 'none', stroke: '#f2b45a', 'stroke-width': 1, 'stroke-opacity': 0.35 });
const TAM_Y = 682;
const R_CUNG = 262;
const diemCung = (deg) => [CX + R_CUNG * Math.cos((deg * Math.PI) / 180), TAM_Y + R_CUNG * Math.sin((deg * Math.PI) / 180)];
const [ax, ay] = diemCung(12);
const [bx, by] = diemCung(-42);
ve(truoc, 'path', { d: `M ${ax} ${ay} A ${R_CUNG} ${R_CUNG} 0 0 0 ${bx} ${by}`, fill: 'none', stroke: '#f2b45a', 'stroke-width': 1.5, 'stroke-dasharray': '3 6', 'stroke-opacity': 0.8 });
// đầu mũi tên tiếp tuyến tại điểm cuối
const tt = (-42 - 90) * (Math.PI / 180);
const mui = (goc) => [bx + 12 * Math.cos(tt + goc), by + 12 * Math.sin(tt + goc)];
const [m1x, m1y] = mui(Math.PI - 0.5);
const [m2x, m2y] = mui(Math.PI + 0.5);
ve(truoc, 'path', { d: `M ${m1x} ${m1y} L ${bx} ${by} L ${m2x} ${m2y}`, fill: 'none', stroke: '#f2b45a', 'stroke-width': 1.5, 'stroke-opacity': 0.9, 'stroke-linecap': 'round' });
const nhanTay = ve(truoc, 'text', { x: 1018, y: 742, fill: LAM, 'fill-opacity': 0.75, 'font-family': 'Plex Mono', 'font-size': 12, 'letter-spacing': 2.6 });
nhanTay.textContent = 'CHỤM · XOAY';

// Làm mờ chân cảnh vào nền để tách khỏi phần chữ
ve(truoc, 'rect', { x: 0, y: 1212, width: 1240, height: 112, fill: 'url(#phai-mo)' });

// ================= Vật thể 3D =================
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);

function chup(v, { kich = 900, t = 2, e = 0, xoayX = 0.12, xoayY = -0.45, cao = 0.3, kc = 8.6, truoc: tr } = {}) {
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
  tr?.(v);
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

const anhHolo = chup(tim, { kich: 1400, t: 0.3, xoayY: -0.35, xoayX: 0.05, kc: 7.4, truoc: (v) => v.phim('Digit1') });
document.getElementById('holo').src = anhHolo;
document.querySelector('.holo-wrap').style.setProperty('--mat-na', `url(${anhHolo})`);

const anh = {
  0: chup(matTroi, { t: 4, xoayX: 0.35, kich: 300 }),
  1: chup(dna, { e: 0.35, xoayY: 0.2, kich: 300 }),
  2: chup(nuiLua, { t: 3, e: 0.45, xoayY: -0.5, kich: 300 }),
  3: chup(nguyenTu, { t: 1.3, e: 0.25, kich: 300 }),
  4: chup(hinhChop, { xoayY: -0.55, kich: 300 }),
  5: chup(tim, { t: 0.5, xoayY: -0.3, kich: 300, truoc: (v) => { v.phim('Digit2'); v.phim('Digit3'); } }),
  6: chup(mayPhat, { t: 0.65, xoayY: -0.35, kc: 9.2, kich: 300 }),
};
for (const img of document.querySelectorAll('[data-vat]')) img.src = anh[img.dataset.vat];

// Logo APEX bản nền tối: cắt phần biểu tượng, xóa nền trắng, đổi màu navy sang sáng
const logo = new Image();
logo.onload = () => {
  const W0 = logo.naturalWidth;
  const H0 = logo.naturalHeight;
  // vùng biểu tượng chiếc khiên trong ảnh gốc (tính theo tỉ lệ để không phụ thuộc kích thước ảnh)
  const sx = Math.round(W0 * 0.355);
  const sy = Math.round(H0 * 0.115);
  const sw = Math.round(W0 * 0.29);
  const sh = Math.round(H0 * 0.545);
  const cv = document.createElement('canvas');
  cv.width = sw;
  cv.height = sh;
  const ctx = cv.getContext('2d');
  ctx.drawImage(logo, sx, sy, sw, sh, 0, 0, sw, sh);
  const im = ctx.getImageData(0, 0, sw, sh);
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    // độ "trắng" → độ trong suốt (nền trắng biến mất, mép mượt)
    const a = Math.min(1, Math.max(0, (238 - Math.min(r, g, b)) / 70));
    if (a <= 0) {
      d[i + 3] = 0;
      continue;
    }
    // bỏ phần trắng đã trộn ở mép để màu không bị bạc
    let [rr, gg, bb] = [r, g, b].map((c) => Math.min(255, Math.max(0, (c - 245 * (1 - a)) / a)));
    // navy (xanh đậm) → sáng để nổi trên nền tối
    if (bb > rr + 25 && bb > gg && rr < 120) [rr, gg, bb] = [232, 240, 250];
    d[i] = rr;
    d[i + 1] = gg;
    d[i + 2] = bb;
    d[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(im, 0, 0);
  document.getElementById('logo-apex').src = cv.toDataURL('image/png');
  document.fonts.ready.then(() => (document.body.dataset.xong = '1'));
};
logo.src = 'logo-apex.webp';
