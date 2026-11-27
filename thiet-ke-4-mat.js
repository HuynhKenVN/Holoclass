// Bản thiết kế hologram 4 mặt HoloClass (đơn vị mm). Chọn bản bằng ?kieu=3 (kim tự tháp treo trong hộp) hoặc ?kieu=4 (iPad nằm ngửa).
// Trục: X = rộng (trái → phải), Y = cao, Z = sâu (0 = phía sau, tăng về phía người xem đứng trước).
import * as THREE from 'three';

const KIEU = new URLSearchParams(location.search).get('kieu') === '4' ? 4 : 3;
const MUC = '#1d2733', NHAT = '#6b7785', XANH = '#0a84c6', CAM = '#e8730c', LAM = '#3d7fa6';
const W = 262, T = 3, E = 90;

// ---------------------------------------------------------------- số liệu hai bản
const B3 = {
  D: 186, cz: 93, H: 130,
  nap: [-3, 189], cuaSo: [51, 211, 13, 173],
  oIpad: [5, 257, 2, 184], ipad: [7, 255, 3.5, 182.5],
  thap: { a: 160, day: 130, dinh: 50 },                 // đáy vuông 160 sát mặt dưới nắp, mũi ở Y = 50
  dt: { z0: 171, z1: 179 },
};
const B4 = {
  D: 192, cz: 96,
  oIpad: [5, 257, 5, 187], ipad: [7, 255, 6.5, 185.5],
  thap: { a: 150, b: 20, y0: 9, y1: 74 },              // đáy nhỏ 20 đặt trên màn hình (chân đệm 3 mm), miệng 150
  dt: { z0: 177, z1: 185 },
};
const C = KIEU === 3 ? B3 : B4;
const DT = { x0: 51, x1: 211, y0: -87, y1: -12, ong: { x: 196, y: -24 }, khe: { x0: 176, x1: 216, y0: -32, y1: -16 } };
const kheBen = { z0: C.dt.z0 - 3, z1: C.dt.z1 + 3, y0: -86, y1: -6 };

// ---------------------------------------------------------------- tiện ích SVG
const NS = 'http://www.w3.org/2000/svg';
function el(svg, ten, thuoc, chu) {
  const e = document.createElementNS(NS, ten);
  for (const k in thuoc) e.setAttribute(k, thuoc[k]);
  if (chu != null) e.textContent = chu;
  svg.appendChild(e);
  return e;
}
const net = (svg, pts, mau = MUC, w = 1.4, them = {}) =>
  el(svg, 'polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: mau, 'stroke-width': w, 'stroke-linejoin': 'round', ...them });
const da = (svg, pts, them) => el(svg, 'polygon', { points: pts.map(p => p.join(',')).join(' '), ...them });
const chu = (svg, x, y, s, them = {}) => el(svg, 'text', { x, y, 'font-size': 12, fill: MUC, ...them }, s);
const hcn = (svg, x0, y0, x1, y1, them) =>
  el(svg, 'rect', { x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0), ...them });
const HALO = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 };
function chuanBi(svg) {
  const defs = el(svg, 'defs', {});
  for (const [id, mau] of [['kt', NHAT], ['tia', XANH]]) {
    const m = el(defs, 'marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
    el(m, 'path', { d: 'M0,1 L10,5 L0,9 z', fill: mau });
  }
  const p = el(defs, 'pattern', { id: 'gach', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
  el(p, 'rect', { width: 5, height: 5, fill: '#2a2f37' });
  el(p, 'line', { x1: 0, y1: 0, x2: 0, y2: 5, stroke: '#4a525e', 'stroke-width': 1.6 });
}
function kichThuoc(svg, p1, p2, lech, nhan) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy);
  const nx = -dy / L, ny = dx / L, s = Math.sign(lech) || 1;
  const a = [p1[0] + nx * lech, p1[1] + ny * lech], b = [p2[0] + nx * lech, p2[1] + ny * lech];
  net(svg, [[p1[0] + nx * s * 3, p1[1] + ny * s * 3], [a[0] + nx * s * 5, a[1] + ny * s * 5]], NHAT, 0.7);
  net(svg, [[p2[0] + nx * s * 3, p2[1] + ny * s * 3], [b[0] + nx * s * 5, b[1] + ny * s * 5]], NHAT, 0.7);
  el(svg, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: NHAT, 'stroke-width': 0.8, 'marker-start': 'url(#kt)', 'marker-end': 'url(#kt)' });
  let goc = Math.atan2(dy, dx) * 180 / Math.PI;
  if (goc > 90) goc -= 180; if (goc <= -90) goc += 180;
  const mx = (a[0] + b[0]) / 2 + nx * s * 8, my = (a[1] + b[1]) / 2 + ny * s * 8;
  el(svg, 'text', { x: mx, y: my, 'font-size': 11.5, 'font-family': 'Mono, Consolas, monospace', fill: MUC, 'text-anchor': 'middle',
    'dominant-baseline': 'middle', transform: `rotate(${goc} ${mx} ${my})`, ...HALO }, nhan);
}
function nhanDan(svg, x, y, tx, ty, s, mau = MUC, canh = 'start') {
  net(svg, [[x, y], [tx, ty]], mau, 0.8);
  el(svg, 'circle', { cx: x, cy: y, r: 2.2, fill: mau });
  chu(svg, tx + (canh === 'start' ? 4 : -4), ty + 4, s, { 'text-anchor': canh, fill: mau, 'font-size': 12, ...HALO });
}
// phản chiếu điểm p qua đường thẳng ab; giao của đoạn pq với đường ab
function doiXung(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const h = [a[0] + t * dx, a[1] + t * dy];
  return [2 * h[0] - p[0], 2 * h[1] - p[1]];
}
function giao(p, q, a, b) {
  const r = [q[0] - p[0], q[1] - p[1]], s = [b[0] - a[0], b[1] - a[1]];
  const t = ((a[0] - p[0]) * s[1] - (a[1] - p[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
  return [p[0] + t * r[0], p[1] + t * r[1]];
}

// ---------------------------------------------------------------- MẶT CẮT
function veMatCat() {
  const svg = document.getElementById('svgCat'); chuanBi(svg);
  const s = 1.25, ox = 108, oy = 326;
  const P = (z, y) => [ox + z * s, oy - y * s];
  const D = C.D;
  const den = { fill: 'url(#gach)', stroke: MUC, 'stroke-width': 1.2 };
  const trong = { fill: '#d7eefa', stroke: LAM, 'stroke-width': 1.2 };
  const thap = { fill: '#cfeaf8', 'fill-opacity': 0.55, stroke: LAM, 'stroke-width': 2.6, 'stroke-linejoin': 'round' };

  net(svg, [P(-30, -E), P(560, -E)], '#9aa5b1', 1);
  // khối đế chứa điện thoại
  hcn(svg, ...P(0, -T), ...P(D, 0), den);
  hcn(svg, ...P(0, -E), ...P(D, -E + T), den);
  hcn(svg, ...P(0, -E + T), ...P(T, -T), den);
  hcn(svg, ...P(D - T, -E + T), ...P(D, DT.khe.y0), den);
  hcn(svg, ...P(D - T, DT.khe.y1), ...P(D, -T), den);
  for (const z of [C.dt.z0 - 4, C.dt.z1 + 1]) { hcn(svg, ...P(z, -E + T), ...P(z + T, -E + T + 8), den); hcn(svg, ...P(z, -T - 8), ...P(z + T, -T), den); }
  hcn(svg, ...P(C.dt.z0, DT.y0), ...P(C.dt.z1, DT.y1), { fill: '#3a3f47', stroke: MUC, 'stroke-width': 1.2, rx: 2 });
  chu(svg, ...P(80, -52), 'Khối đế rỗng chứa điện thoại', { 'text-anchor': 'middle', fill: NHAT, 'font-size': 11.5 });

  let tiaMat, mat, ySan, mHat, nhanTia;
  if (KIEU === 3) {
    const { H } = C, th = C.thap, [z0w, z1w] = [C.cuaSo[2], C.cuaSo[3]];
    hcn(svg, ...P(0, 0), ...P(T, H), trong);
    hcn(svg, ...P(D - T, 0), ...P(D, H), trong);
    hcn(svg, ...P(C.nap[0], H), ...P(z0w, H + T), den);
    hcn(svg, ...P(z1w, H), ...P(C.nap[1], H + T), den);
    hcn(svg, ...P(C.nap[0], H + T), ...P(C.oIpad[2], H + T + 6), den);
    hcn(svg, ...P(C.oIpad[3], H + T), ...P(C.nap[1], H + T + 6), den);
    hcn(svg, ...P(C.ipad[2], H + T), ...P(C.ipad[3], H + T + 6), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.2, rx: 2 });
    net(svg, [P(z0w, H + T + 0.6), P(z1w, H + T + 0.6)], XANH, 2.4);
    da(svg, [P(z0w, th.day), P(C.cz, th.dinh), P(z1w, th.day)], thap);
    const g = P(z1w, th.day);
    el(svg, 'path', { d: `M ${g[0] - 36} ${g[1]} A 36 36 0 0 0 ${g[0] - 25.5} ${g[1] + 25.5}`, fill: 'none', stroke: MUC, 'stroke-width': 1 });
    chu(svg, g[0] - 64, g[1] + 22, '45°', { 'font-family': 'Mono', 'font-size': 13 });
    // người xem phía trước thấy hình trên mặt phía xa (mặt sau của kim tự tháp)
    mat = [500, 92]; ySan = H + T;
    mHat = [[z0w, th.day], [C.cz, th.dinh]];
    tiaMat = [28, 50, 72];
    nhanTia = 'mặt phía xa: hình hiện ở đây';
    // nhãn + kích thước
    nhanDan(svg, ...P(120, H + T + 6), P(150, 205)[0], P(150, 205)[1], 'iPad 11" úp màn hình xuống', MUC);
    nhanDan(svg, ...P(D - 1.5, 100), P(D, 100)[0] + 46, P(D, 175)[1], 'Bốn mặt hộp trong suốt', LAM);
    nhanDan(svg, ...P(150, 107), P(232, 150)[0], P(232, 150)[1], 'Kim tự tháp treo dưới nắp, mũi chúc xuống', LAM);
    kichThuoc(svg, P(0, -E), P(0, H + T + 6), -46, String(E + H + T + 6));
    kichThuoc(svg, P(0, 0), P(0, H), -22, String(H));
    kichThuoc(svg, P(0, -E), P(0, 0), -22, String(E));
    kichThuoc(svg, P(0, -E), P(D, -E), 18, String(D));
    kichThuoc(svg, P(z0w, H + T + 6), P(z1w, H + T + 6), -16, '160');
    kichThuoc(svg, P(C.cz, th.dinh), P(C.cz, th.day), 26, String(th.day - th.dinh));
  } else {
    const th = C.thap, h0 = C.cz - th.b / 2, h1 = C.cz + th.b / 2, m0 = C.cz - th.a / 2, m1 = C.cz + th.a / 2;
    hcn(svg, ...P(0, 0), ...P(C.oIpad[2], 6), den);
    hcn(svg, ...P(C.oIpad[3], 0), ...P(D, 6), den);
    hcn(svg, ...P(C.ipad[2], 0), ...P(C.ipad[3], 6), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.2, rx: 2 });
    net(svg, [P(C.ipad[2] + 8, 5.4), P(C.ipad[3] - 8, 5.4)], XANH, 2.4);
    for (const z of [h0 - 1, h1 - 3]) hcn(svg, ...P(z, 6), ...P(z + 4, th.y0), { fill: '#9aa5b1' });
    da(svg, [P(m0, th.y1), P(h0, th.y0), P(h1, th.y0), P(m1, th.y1)], thap);
    const g = P(h1, th.y0);
    el(svg, 'path', { d: `M ${g[0] + 36} ${g[1]} A 36 36 0 0 0 ${g[0] + 25.5} ${g[1] - 25.5}`, fill: 'none', stroke: MUC, 'stroke-width': 1 });
    chu(svg, g[0] + 40, g[1] - 4, '45°', { 'font-family': 'Mono', 'font-size': 13 });
    mat = [500, 40]; ySan = 6;
    mHat = [[h1, th.y0], [m1, th.y1]];
    tiaMat = [118, 138, 158];
    nhanTia = 'mặt gần: hình hiện ở đây';
    nhanDan(svg, ...P(185, 6), P(215, 112)[0], P(215, 112)[1], 'iPad 11" nằm ngửa, màn hình lên trên', MUC);
    nhanDan(svg, ...P(m1 - 12, th.y1 - 12), P(215, 140)[0], P(215, 140)[1], 'Kim tự tháp cụt đứng trên màn hình bằng đáy nhỏ', LAM);
    nhanDan(svg, ...P(h1 - 1, 7.5), P(225, 9)[0], P(225, 9)[1], 'Chân đệm silicon 3 mm', NHAT);
    kichThuoc(svg, P(0, -E), P(0, th.y1), -46, String(E + th.y1));
    kichThuoc(svg, P(0, -E), P(0, 0), -22, String(E));
    kichThuoc(svg, P(0, -E), P(D, -E), 18, String(D));
    kichThuoc(svg, P(m0, th.y1), P(m1, th.y1), -14, String(th.a));
    kichThuoc(svg, P(h0, th.y0), P(h1, th.y0), 22, String(th.b));
    kichThuoc(svg, P(m1, th.y0), P(m1, th.y1), -22, String(th.y1 - th.y0));
  }

  // tia sáng: điểm màn hình → mặt hắt → mắt; ảnh ảo = đối xứng của điểm màn hình qua mặt hắt
  const ao = [];
  for (const z0 of tiaMat) {
    const S = [z0, ySan], V = doiXung(S, ...mHat), Pp = giao(V, mat, ...mHat);
    net(svg, [P(...S), P(...Pp)], XANH, 1.3);
    el(svg, 'line', { x1: P(...Pp)[0], y1: P(...Pp)[1], x2: P(...mat)[0] - 10, y2: P(...mat)[1], stroke: XANH, 'stroke-width': 1.3, 'marker-end': 'url(#tia)' });
    net(svg, [P(...V), P(...Pp)], XANH, 0.8, { 'stroke-dasharray': '3 3', opacity: 0.6 });
    ao.push(V);
  }
  net(svg, [P(...ao[0]), P(...ao[2])], '#d23a6b', 3.2, { 'stroke-dasharray': '1 4', 'stroke-linecap': 'round' });
  const giua = P(...ao[1]);
  if (KIEU === 3) nhanDan(svg, giua[0] - 2, giua[1], giua[0] - 70, giua[1] + 120, 'Ảnh ảo', '#d23a6b', 'end');
  else nhanDan(svg, giua[0] - 2, giua[1], P(40, 110)[0], P(40, 110)[1], 'Ảnh ảo', '#d23a6b', 'end');
  const mh = P((mHat[0][0] + mHat[1][0]) / 2, (mHat[0][1] + mHat[1][1]) / 2);
  const gocChu = KIEU === 3 ? 45 : -45, lx = mh[0] + (KIEU === 3 ? -8 : 8), ly = mh[1] + 9;
  chu(svg, lx, ly, nhanTia, { fill: LAM, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', transform: `rotate(${gocChu} ${lx} ${ly})`, ...HALO });
  const m = P(...mat);
  el(svg, 'path', { d: `M ${m[0] - 4} ${m[1]} q 14 -12 28 0 q -14 12 -28 0 z`, fill: '#fff', stroke: MUC, 'stroke-width': 1.3 });
  el(svg, 'circle', { cx: m[0] + 8, cy: m[1], r: 3.5, fill: MUC });
  chu(svg, m[0] + 10, m[1] + 26, 'Người xem', { 'font-size': 12, 'text-anchor': 'middle' });

  // vùng camera
  const cam = [D, DT.ong.y], xa = 520, nua = 25 * Math.PI / 180;
  const tren = [xa, cam[1] + (xa - D) * Math.tan(nua)], cham = D + (cam[1] + E) / Math.tan(nua);
  da(svg, [cam, tren, [xa, -E], [cham, -E]].map(q => P(...q)), { fill: CAM, 'fill-opacity': 0.12 });
  net(svg, [P(...tren), P(...cam), P(cham, -E)], CAM, 1.1, { 'stroke-dasharray': '6 4' });
  el(svg, 'circle', { cx: P(...cam)[0], cy: P(...cam)[1], r: 3.4, fill: CAM, stroke: '#fff', 'stroke-width': 1 });
  const nv = P(445, -10);
  chu(svg, nv[0], nv[1] - 6, 'Vùng cử chỉ  →', { fill: CAM, 'font-weight': 700, 'text-anchor': 'middle', ...HALO });
  chu(svg, nv[0], nv[1] + 10, 'cách hộp 0,5–2 m', { fill: CAM, 'text-anchor': 'middle', 'font-size': 11, ...HALO });
  nhanDan(svg, ...P(D + 1, DT.ong.y - 2), P(240, -80)[0], P(240, -80)[1], 'Khe camera, camera sau nhìn thẳng', CAM);
}

// ---------------------------------------------------------------- HÌNH CHIẾU
function veHinhChieu() {
  const svg = document.getElementById('svgChieu'); chuanBi(svg);
  const s = 0.85, D = C.D;
  const den = { fill: 'url(#gach)', stroke: MUC, 'stroke-width': 1.1 };
  const trong = { fill: '#eef8fd', stroke: LAM, 'stroke-width': 1.1 };
  const thap = { fill: '#cfeaf8', 'fill-opacity': 0.6, stroke: LAM, 'stroke-width': 1.4 };
  const an = { fill: 'none', stroke: '#c9ced6', 'stroke-width': 1, 'stroke-dasharray': '5 3' };

  // --- nhìn từ phía trước
  let ox = 80, oy = KIEU === 3 ? 240 : 200;
  let P = (x, y) => [ox + x * s, oy - y * s];
  const nhinTruoc = KIEU === 3 ? 48 : 70;
  chu(svg, ox, nhinTruoc, 'Nhìn từ phía trước', { fill: NHAT, 'font-size': 12 });
  hcn(svg, ...P(0, -E), ...P(W, 0), den);
  hcn(svg, ...P(DT.x0, DT.y0), ...P(DT.x1, DT.y1), an);
  el(svg, 'rect', { x: P(DT.khe.x0, 0)[0], y: P(0, DT.khe.y1)[1], width: 40 * s, height: 16 * s, rx: 6, fill: '#fff', stroke: MUC, 'stroke-width': 1 });
  const camF = P(DT.ong.x, DT.ong.y);
  el(svg, 'circle', { cx: camF[0], cy: camF[1], r: 3.2, fill: CAM, stroke: '#fff', 'stroke-width': 1 });
  let caoTong;
  if (KIEU === 3) {
    const H = C.H, th = C.thap; caoTong = H + T + 6;
    hcn(svg, ...P(0, 0), ...P(W, H), trong);
    hcn(svg, ...P(0, H), ...P(W, H + T), den);
    hcn(svg, ...P(0, H + T), ...P(5, H + T + 6), den);
    hcn(svg, ...P(257, H + T), ...P(W, H + T + 6), den);
    hcn(svg, ...P(C.ipad[0], H + T), ...P(C.ipad[1], H + T + 6), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.1, rx: 2 });
    da(svg, [P(C.cuaSo[0], th.day), P(W / 2, th.dinh), P(C.cuaSo[1], th.day)], thap);
  } else {
    const th = C.thap; caoTong = th.y1;
    hcn(svg, ...P(0, 0), ...P(5, 6), den);
    hcn(svg, ...P(257, 0), ...P(W, 6), den);
    hcn(svg, ...P(C.ipad[0], 0), ...P(C.ipad[1], 6), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.1, rx: 2 });
    da(svg, [P(W / 2 - th.a / 2, th.y1), P(W / 2 - th.b / 2, th.y0), P(W / 2 + th.b / 2, th.y0), P(W / 2 + th.a / 2, th.y1)], thap);
  }
  kichThuoc(svg, P(0, -E), P(W, -E), 20, '262');
  kichThuoc(svg, P(W, -E), P(W, caoTong), 24, String(E + caoTong));
  kichThuoc(svg, P(0, -E), P(0, 0), -18, '90');
  nhanDan(svg, camF[0] + 16, camF[1] + 6, P(W, 0)[0] + 40, P(0, -60)[1], 'khe camera 40 × 16', CAM);

  // --- nhìn từ trên xuống
  ox = 470; oy = 66;
  P = (x, z) => [ox + x * s, oy + (z + 3) * s];
  chu(svg, ox, 32, 'Nhìn từ trên xuống', { fill: NHAT, 'font-size': 12 });
  if (KIEU === 3) {
    hcn(svg, ...P(0, C.nap[0]), ...P(W, C.nap[1]), den);
    hcn(svg, ...P(5, 2), ...P(257, 184), { fill: '#fff', stroke: MUC, 'stroke-width': 0.8 });
    hcn(svg, ...P(C.ipad[0], C.ipad[2]), ...P(C.ipad[1], C.ipad[3]), { fill: '#c9ced6', stroke: MUC, 'stroke-width': 1.1, rx: 8 });
    const [x0, x1, z0, z1] = C.cuaSo;
    hcn(svg, ...P(x0, z0), ...P(x1, z1), { fill: 'none', stroke: LAM, 'stroke-width': 1, 'stroke-dasharray': '5 3' });
    net(svg, [P(x0, z0), P(x1, z1)], LAM, 0.9, { 'stroke-dasharray': '5 3' });
    net(svg, [P(x1, z0), P(x0, z1)], LAM, 0.9, { 'stroke-dasharray': '5 3' });
    chu(svg, ...P(W / 2, 40), 'iPad (mặt lưng)', { 'text-anchor': 'middle', 'font-size': 11.5, ...HALO });
    chu(svg, ...P(W / 2, 112), 'cửa sổ + kim tự tháp 160 × 160 (khuất)', { 'text-anchor': 'middle', 'font-size': 10.5, fill: LAM, ...HALO });
    kichThuoc(svg, P(0, C.nap[0]), P(W, C.nap[0]), -12, '262');
    kichThuoc(svg, P(0, C.nap[0]), P(0, C.nap[1]), 14, '192');
  } else {
    hcn(svg, ...P(0, 0), ...P(W, D), den);
    hcn(svg, ...P(C.ipad[0], C.ipad[2]), ...P(C.ipad[1], C.ipad[3]), { fill: '#2b2f36', stroke: MUC, 'stroke-width': 1.1, rx: 8 });
    hcn(svg, ...P(C.ipad[0] + 10, C.ipad[2] + 10), ...P(C.ipad[1] - 10, C.ipad[3] - 10), { fill: '#0f1a26' });
    const th = C.thap, cx = W / 2, cz = C.cz;
    const ng = [P(cx - th.a / 2, cz - th.a / 2), P(cx + th.a / 2, cz - th.a / 2), P(cx + th.a / 2, cz + th.a / 2), P(cx - th.a / 2, cz + th.a / 2)];
    const tr = [P(cx - th.b / 2, cz - th.b / 2), P(cx + th.b / 2, cz - th.b / 2), P(cx + th.b / 2, cz + th.b / 2), P(cx - th.b / 2, cz + th.b / 2)];
    da(svg, ng, { fill: '#cfeaf8', 'fill-opacity': 0.25, stroke: '#9fd3f0', 'stroke-width': 1.3 });
    da(svg, tr, { fill: 'none', stroke: '#9fd3f0', 'stroke-width': 1.1 });
    for (let i = 0; i < 4; i++) net(svg, [ng[i], tr[i]], '#9fd3f0', 1);
    chu(svg, ...P(cx, cz + th.a / 2 - 10), 'kim tự tháp 150 → 20', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#cfeaf8' });
    kichThuoc(svg, P(0, 0), P(W, 0), -12, '262');
    kichThuoc(svg, P(0, 0), P(0, D), 14, String(D));
  }
  hcn(svg, ...P(DT.x0, C.dt.z0), ...P(DT.x1, C.dt.z1), { fill: 'none', stroke: CAM, 'stroke-width': 1.2, 'stroke-dasharray': '5 3' });
  hcn(svg, ...P(W - 1, kheBen.z0), ...P(W + 2, kheBen.z1), { fill: CAM });
  nhanDan(svg, ...P(W + 2, (kheBen.z0 + kheBen.z1) / 2), P(185, 248)[0], P(185, 248)[1], 'khe luồn điện thoại', CAM);
  nhanDan(svg, ...P(DT.x0 + 40, C.dt.z1 + 1), P(40, 226)[0], P(40, 226)[1], 'điện thoại trong đế', CAM);
}

// ---------------------------------------------------------------- PHỐI CẢNH 3D
function tim(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.9);
  ctx.bezierCurveTo(cx - r * 1.4, cy, cx - r * 0.9, cy - r * 1.05, cx, cy - r * 0.45);
  ctx.bezierCurveTo(cx + r * 0.9, cy - r * 1.05, cx + r * 1.4, cy, cx, cy + r * 0.9);
}
function anhTim() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(256, 256, 20, 256, 256, 250);
  rad.addColorStop(0, 'rgba(255,90,140,0.5)'); rad.addColorStop(1, 'rgba(255,60,120,0)');
  g.fillStyle = rad; g.fillRect(0, 0, 512, 512);
  g.shadowColor = '#ff5d8f'; g.shadowBlur = 40;
  tim(g, 256, 270, 150); g.fillStyle = '#ff4f86'; g.fill();
  g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#ffd1df'; tim(g, 256, 270, 150); g.stroke();
  return new THREE.CanvasTexture(c);
}

function ve3D() {
  const khung = document.getElementById('o3d');
  const Wp = khung.clientWidth, Hp = khung.clientHeight;
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas3d'), antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(window.devicePixelRatio); renderer.setSize(Wp, Hp); renderer.setClearColor(0xffffff);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const den = new THREE.DirectionalLight(0xffffff, 1.6); den.position.set(400, 700, 500); scene.add(den);
  const goc = new THREE.Group(); scene.add(goc);
  const vlDen = new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.45, metalness: 0.05 });
  const vlTrong = new THREE.MeshPhysicalMaterial({ color: 0xcfe9f7, transparent: true, opacity: 0.14, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const vlThap = new THREE.MeshPhysicalMaterial({ color: 0x8fd0f5, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const vlIpad = new THREE.MeshStandardMaterial({ color: 0xaeb4bc, roughness: 0.35, metalness: 0.6 });
  function khoi(x0, x1, y0, y1, z0, z1, vl, vien = 0x000000) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    const m = new THREE.Mesh(g, vl); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); goc.add(m);
    if (vien != null) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: vien, transparent: true, opacity: 0.8 }));
      l.position.copy(m.position); goc.add(l);
    }
    return m;
  }
  function luoi(dinh, mat, vl, vien) {
    const pos = [];
    for (const f of mat) for (const i of [0, 1, 2, 0, 2, 3].slice(0, f.length === 3 ? 3 : 6)) pos.push(...dinh[f[i]]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    goc.add(new THREE.Mesh(g, vl));
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), new THREE.LineBasicMaterial({ color: vien })); goc.add(l);
  }
  const D = C.D;
  // khối đế + điện thoại
  const kb = kheBen, kh = DT.khe;
  khoi(0, W, -T, 0, 0, D, vlDen);
  khoi(0, W, -E, -E + T, 0, D, vlDen);
  khoi(0, W, -E + T, -T, 0, T, vlDen);
  khoi(0, T, -E + T, -T, T, D - T, vlDen);
  khoi(W - T, W, -E + T, -T, T, kb.z0, vlDen);
  khoi(W - T, W, -E + T, -T, kb.z1, D - T, vlDen);
  khoi(W - T, W, -E + T, kb.y0, kb.z0, kb.z1, vlDen);
  khoi(W - T, W, kb.y1, -T, kb.z0, kb.z1, vlDen);
  khoi(0, W, -E + T, kh.y0, D - T, D, vlDen);
  khoi(0, W, kh.y1, -T, D - T, D, vlDen);
  khoi(0, kh.x0, kh.y0, kh.y1, D - T, D, vlDen);
  khoi(kh.x1, W, kh.y0, kh.y1, D - T, D, vlDen);
  khoi(DT.x0, DT.x1, DT.y0, DT.y1, C.dt.z0, C.dt.z1, new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.4, metalness: 0.5 }), 0x2b2f36);
  khoi(DT.ong.x - 14, DT.ong.x + 14, DT.ong.y - 7, DT.ong.y + 7, C.dt.z1, C.dt.z1 + 2, new THREE.MeshStandardMaterial({ color: 0x23272d }), null);
  const ongK = new THREE.Mesh(new THREE.CircleGeometry(4, 24), new THREE.MeshBasicMaterial({ color: CAM }));
  ongK.position.set(DT.ong.x, DT.ong.y, C.dt.z1 + 2.1); goc.add(ongK);

  const timVl = new THREE.SpriteMaterial({ map: anhTim(), transparent: true, depthWrite: false });
  let tamTim;
  if (KIEU === 3) {
    const H = C.H, [x0, x1, z0, z1] = C.cuaSo, th = C.thap;
    // 4 mặt hộp trong suốt
    khoi(0, W, 0, H, 0, T, vlTrong, 0x3d7fa6);
    khoi(0, T, 0, H, T, D - T, vlTrong, 0x3d7fa6);
    khoi(W - T, W, 0, H, T, D - T, vlTrong, 0x3d7fa6);
    // nắp có cửa sổ vuông + viền + iPad úp
    khoi(0, W, H, H + T, C.nap[0], z0, vlDen); khoi(0, W, H, H + T, z1, C.nap[1], vlDen);
    khoi(0, x0, H, H + T, z0, z1, vlDen); khoi(x1, W, H, H + T, z0, z1, vlDen);
    const yv = H + T;
    khoi(0, W, yv, yv + 6, C.nap[0], 2, vlDen); khoi(0, W, yv, yv + 6, 184, C.nap[1], vlDen);
    khoi(0, 5, yv, yv + 6, 2, 184, vlDen); khoi(257, W, yv, yv + 6, 2, 83, vlDen); khoi(257, W, yv, yv + 6, 103, 184, vlDen);
    khoi(C.ipad[0], C.ipad[1], yv, yv + 6, C.ipad[2], C.ipad[3], vlIpad, 0x55606c);
    // kim tự tháp treo, mũi chúc xuống
    const dinh = [[x0, th.day, z0], [x1, th.day, z0], [x1, th.day, z1], [x0, th.day, z1], [W / 2, th.dinh, C.cz]];
    luoi(dinh, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], vlThap, 0x1c7fb8);
    tamTim = new THREE.Vector3(W / 2, 84, C.cz);
    const sp = new THREE.Sprite(timVl); sp.position.copy(tamTim); sp.scale.set(56, 56, 1); goc.add(sp);
    khoi(0, W, 0, H, D - T, D, vlTrong, 0x3d7fa6);
  } else {
    const th = C.thap, cx = W / 2, cz = C.cz;
    // viền giữ iPad trên mặt đế + iPad nằm ngửa
    khoi(0, W, 0, 6, 0, 5, vlDen); khoi(0, W, 0, 6, 187, D, vlDen);
    khoi(0, 5, 0, 6, 5, 187, vlDen); khoi(257, W, 0, 6, 5, 86, vlDen); khoi(257, W, 0, 6, 106, 187, vlDen);
    khoi(C.ipad[0], C.ipad[1], 0, 6, C.ipad[2], C.ipad[3], vlIpad, 0x55606c);
    const man = new THREE.Mesh(new THREE.PlaneGeometry(C.ipad[1] - C.ipad[0] - 16, C.ipad[3] - C.ipad[2] - 16), new THREE.MeshBasicMaterial({ color: 0x0b1420 }));
    man.rotation.x = -Math.PI / 2; man.position.set(cx, 6.1, cz); goc.add(man);
    // 4 hình nhỏ trên màn hình (4 góc nhìn)
    const nho = new THREE.MeshBasicMaterial({ map: timVl.map, transparent: true, depthWrite: false });
    for (const [dx, dz, r] of [[0, 45, 0], [0, -45, Math.PI], [45, 0, Math.PI / 2], [-45, 0, -Math.PI / 2]]) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), nho);
      q.rotation.set(-Math.PI / 2, 0, r); q.position.set(cx + dx, 6.2, cz + dz); goc.add(q);
    }
    // chân đệm
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3, 16), new THREE.MeshStandardMaterial({ color: 0xd8dde3, transparent: true, opacity: 0.8 }));
      c.position.set(cx + a * (th.b / 2 - 2), 7.5, cz + b * (th.b / 2 - 2)); goc.add(c);
    }
    const A = th.a / 2, Bn = th.b / 2;
    const dinh = [[cx - A, th.y1, cz - A], [cx + A, th.y1, cz - A], [cx + A, th.y1, cz + A], [cx - A, th.y1, cz + A],
                  [cx - Bn, th.y0, cz - Bn], [cx + Bn, th.y0, cz - Bn], [cx + Bn, th.y0, cz + Bn], [cx - Bn, th.y0, cz + Bn]];
    luoi(dinh, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], vlThap, 0x1c7fb8);
    tamTim = new THREE.Vector3(cx, 40, cz);
    const sp = new THREE.Sprite(timVl); sp.position.copy(tamTim); sp.scale.set(55, 55, 1); goc.add(sp);
  }

  // vùng nhìn camera sau
  const camW = new THREE.Vector3(DT.ong.x, DT.ong.y, D), nua = 30 * Math.PI / 180, cao = 170;
  const nonG = new THREE.ConeGeometry(Math.tan(nua) * cao, cao, 48, 1, true).translate(0, -cao / 2, 0).rotateX(Math.PI);
  const non = new THREE.Mesh(nonG, new THREE.MeshBasicMaterial({ color: CAM, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }));
  non.position.copy(camW); non.rotation.x = Math.PI / 2; scene.add(non);
  const nonVien = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(Math.tan(nua) * cao, cao, 12, 1, true).translate(0, -cao / 2, 0).rotateX(Math.PI), 1),
    new THREE.LineDashedMaterial({ color: CAM, dashSize: 6, gapSize: 5, transparent: true, opacity: 0.55 }));
  nonVien.computeLineDistances(); nonVien.position.copy(camW); nonVien.rotation.x = Math.PI / 2; scene.add(nonVien);
  const vong = new THREE.Mesh(new THREE.RingGeometry(Math.tan(nua) * cao - 0.8, Math.tan(nua) * cao + 0.8, 64),
    new THREE.MeshBasicMaterial({ color: CAM, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  vong.position.set(camW.x, camW.y, D + cao); scene.add(vong);

  const tam = KIEU === 3 ? new THREE.Vector3(W / 2 + 10, 35, 190) : new THREE.Vector3(W / 2 + 10, 0, 200);
  const kich = KIEU === 3 ? 270 : 240, tl = Wp / Hp;
  const camera = new THREE.OrthographicCamera(-kich * tl, kich * tl, kich, -kich, 1, 5000);
  camera.position.copy(tam).add(new THREE.Vector3(0.85, KIEU === 3 ? 0.62 : 0.8, 1.3).normalize().multiplyScalar(1500));
  camera.lookAt(tam); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  renderer.render(scene, camera);

  // nhãn
  const svg = document.getElementById('nhan3d'); svg.setAttribute('width', Wp); svg.setAttribute('height', Hp);
  const chieu = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * Wp, (1 - v.y) / 2 * Hp]; };
  const at = (p, tx, ty, so, ten, mau = MUC) => {
    const trai = tx < p[0];
    el(svg, 'line', { x1: p[0], y1: p[1], x2: tx, y2: ty, stroke: mau, 'stroke-width': 0.9 });
    el(svg, 'circle', { cx: p[0], cy: p[1], r: 2.6, fill: mau });
    const nx = tx + (trai ? -14 : 14);
    if (so) {
      el(svg, 'circle', { cx: nx, cy: ty, r: 10.5, fill: mau });
      el(svg, 'text', { x: nx, y: ty + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11.5, 'font-family': 'Mono' }, so);
    }
    el(svg, 'text', { x: nx + (so ? (trai ? -16 : 16) : 0), y: ty + 4.5, 'text-anchor': trai ? 'end' : 'start', fill: mau, 'font-size': 13.5,
      'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }, ten);
  };
  const L = 215, R = 690;
  if (KIEU === 3) {
    const H = C.H;
    at(chieu(W / 2 - 20, H + T + 6, 60), L, 70, null, 'iPad 11" úp màn hình xuống');
    at(chieu(2, H + T, 140), L, 130, '4', 'Nắp khoét cửa sổ 160 × 160');
    at(chieu(tamTim.x - 20, tamTim.y, tamTim.z), L, 230, null, 'Ảnh ảo 3D (thấy từ 4 phía)', '#d23a6b');
    at(chieu(DT.ong.x, DT.ong.y, D + 2), L, 470, null, 'Khe camera (camera sau)', CAM);
    at(chieu(camW.x - Math.tan(nua) * cao, camW.y, D + cao), L, 540, null, 'Vùng cử chỉ 0,5–2 m', CAM);
    at(chieu(30, -E / 2, D), L, 600, '1', 'Khối đế dày 90 mm');
    at(chieu(W - 2, H + T + 6, 20), R, 130, '5', 'Viền giữ iPad');
    at(chieu(W / 2 + 40, 95, C.cz + 30), R, 250, '6', 'Kim tự tháp 4 mặt');
    at(chieu(W - 1, 100, 60), R, 330, '3', 'Mặt bên trong');
    at(chieu(150, 30, D), R, 430, '2', 'Mặt trước, sau trong');
    at(chieu(W, (kb.y0 + kb.y1) / 2, (kb.z0 + kb.z1) / 2), R, 540, '7', 'Khe luồn điện thoại');
  } else {
    const th = C.thap;
    at(chieu(W / 2 + th.a / 2 - 10, th.y1 - 5, C.cz - 40), R, 120, '3', 'Kim tự tháp cụt');
    at(chieu(tamTim.x - 15, tamTim.y, tamTim.z), L, 120, null, 'Ảnh ảo 3D (thấy từ 4 phía)', '#d23a6b');
    at(chieu(30, 6, 30), L, 200, null, 'iPad 11" nằm ngửa', MUC);
    at(chieu(W - 2, 6, 40), R, 200, '2', 'Viền giữ iPad');
    at(chieu(W / 2 - 45, 6.2, C.cz), L, 270, null, '4 hình trên màn hình', XANH);
    at(chieu(DT.ong.x, DT.ong.y, D + 2), L, 430, null, 'Khe camera (camera sau)', CAM);
    at(chieu(camW.x - Math.tan(nua) * cao, camW.y, D + cao), L, 520, null, 'Vùng cử chỉ 0,5–2 m', CAM);
    at(chieu(20, -E / 2, D), L, 590, '1', 'Khối đế dày 90 mm');
    at(chieu(W, (kb.y0 + kb.y1) / 2, (kb.z0 + kb.z1) / 2), R, 470, '4', 'Khe luồn điện thoại');
  }
}

// ---------------------------------------------------------------- bảng + ghi chú
function dienChu() {
  const den = '<span class="den"></span>Mica đen', trong = '<span class="trong"></span>Mica trong';
  let tieuDe, phu, ban, hang, ghi;
  const deChung = (D) => [
    ['1', 'Đế: mặt trên + đáy', den, `262 × ${D}`, 2, KIEU === 3 ? 'Mặt trên đế cũng là đáy hộp' : 'Mặt trên đỡ iPad'],
    ['1', 'Đế: trước + sau', den, '262 × 84', 2, 'Mặt trước khoét khe camera 40 × 16 (tâm cách mép phải 66, mép trên 21); mặt sau khoan lỗ thoát nhiệt'],
    ['1', 'Đế: 2 mặt bên', den, `${D - 6} × 84`, 2, 'Bên phải khoét khe 80 × 14 sát mặt trước để luồn điện thoại và cáp sạc'],
  ];
  const ray = (so) => [so, 'Ray giữ điện thoại', den, '256 × 8 · 8 × 8', 5, '4 thanh tạo khe 10 mm sau mặt trước đế; khối chặn đầu trái để ống kính trùng khe'];
  if (KIEU === 3) {
    tieuDe = 'HoloClass · Hộp hologram 4 mặt'; ban = '03 · 27/11/2026';
    phu = 'Kim tự tháp treo dưới nắp · iPad 11 inch úp màn hình · nhìn được từ 4 phía';
    hang = [...deChung(186),
      ['2', 'Hộp: trước + sau', trong, '262 × 130', 2, 'Cả 4 mặt hộp đều trong để nhìn từ mọi phía'],
      ['3', 'Hộp: 2 mặt bên', trong, '180 × 130', 2, 'Kẹp giữa mặt trước và mặt sau'],
      ['4', 'Nắp', den, '262 × 192', 1, 'Khoét cửa sổ vuông 160 × 160, tâm cách mép trái 131, mép trước 96'],
      ['5', 'Viền giữ iPad', den, '262 × 5 · 182 × 5', 8, 'Dán chồng 2 lớp (cao 6 mm), chừa ô 252 × 182; khía 20 mm cho cáp sạc'],
      ['6', 'Kim tự tháp: 4 mặt tam giác', trong + ' 2 mm', 'đáy 160 · cao 113', 4, 'Cạnh bên 139, góc đáy 54,7°. Ghép mũi chúc xuống, dán miệng vào mặt dưới nắp quanh cửa sổ'],
      ray('7'),
      ['·', 'Phụ kiện', 'Keo dán mica (hoặc keo AB), băng dính trong để ghép kim tự tháp, 4 chân cao su, cáp sạc.', '', '', '']];
    ghi = [
      ['Nguyên lý.', 'iPad úp chiếu 4 góc nhìn xuống 4 mặt kim tự tháp. Người đứng ở mỗi phía nhìn xuyên qua mặt gần và thấy hình phản chiếu trên <b>mặt phía xa</b>. Vật thể như lơ lửng giữa hộp, đi quanh hộp đều thấy.'],
      ['Kích thước hình.', 'Mỗi góc nhìn chỉ có tam giác cao 80 mm trên màn hình, vật thể cao khoảng 5–6 cm. Màn hình lớn hơn thì phóng to cả kim tự tháp và hộp theo tỉ lệ.'],
      ['Phần mềm.', 'Dùng chế độ 4 góc nhìn của web, thu vào ô 160 × 160 giữa màn hình. iPad úp nên có thể phải lật từng hình.'],
      ['Camera.', 'Điện thoại trong đế chỉ nhìn ra phía trước, nên người điều khiển đứng phía trước, người xem ở 3 phía còn lại.'],
      ['Lắp ráp.', 'Khối đế → 4 mặt hộp. Ghép 4 tam giác bằng băng dính trong ở mặt ngoài, dán miệng vào mặt dưới nắp; nắp kèm kim tự tháp nhấc ra được.'],
      ['Khi trình chiếu.', 'Hộp trong suốt cả 4 mặt nên cần phòng tối, nền web đen tuyệt đối, iPad sáng 100%.'],
    ];
  } else {
    tieuDe = 'HoloClass · Kim tự tháp trên iPad nằm ngửa'; ban = '04 · 27/11/2026';
    phu = 'Kim tự tháp cụt đứng trên màn hình · không có hộp · nhìn được từ 4 phía';
    hang = [...deChung(192),
      ['2', 'Viền giữ iPad', den, '262 × 5 · 182 × 5', 8, 'Dán chồng 2 lớp lên mặt trên đế, chừa ô 252 × 182; khía 20 mm cho cáp sạc'],
      ['3', 'Kim tự tháp: 4 mặt hình thang', trong + ' 2 mm', 'đáy 20 · 150 · cao 92', 4, 'Cạnh bên 113, góc đáy lớn 54,7°. Ghép đáy nhỏ xuống dưới, mặt nghiêng 45°'],
      ['·', 'Chân đệm', 'Silicon trong', 'Ø 5 × 3', 4, 'Dán dưới 4 góc đáy nhỏ để mica không làm trầy màn hình'],
      ray('4'),
      ['·', 'Phụ kiện', 'Keo dán mica, băng dính trong để ghép kim tự tháp, 4 chân cao su, cáp sạc. Có thể thêm lồng mica trong 170 × 170 × 80 để che bụi.', '', '', '']];
    ghi = [
      ['Nguyên lý.', 'iPad nằm ngửa hiện 4 hình quanh tâm màn hình. Mỗi hình chiếu lên mặt kim tự tháp <b>gần người xem</b> rồi bật ngang ra ngoài, nên ảnh như lơ lửng giữa kim tự tháp.'],
      ['Đây là prototype ban đầu.', 'Đúng kiểu nhóm đã định: tablet nằm ngửa + 4 tấm nhựa. Đế dày chỉ thêm chỗ giấu điện thoại nhận cử chỉ.'],
      ['Kích thước hình.', 'Mỗi hình nằm trong vùng khoảng 65 mm quanh tâm, vật thể cao khoảng 5 cm. Dùng chế độ 4 góc nhìn có sẵn của web; màn hình ngửa nên không cần lật ảnh.'],
      ['Nhược điểm.', 'Không có hộp che nên ánh sáng phòng làm hình mờ, kim tự tháp dễ bị đụng, bám bụi. Cần phòng tối; nên làm thêm lồng mica trong nếu mang đi nhiều.'],
      ['Camera.', 'Điện thoại trong đế nhìn thẳng ra phía trước qua khe; người điều khiển đứng trước, người xem quanh 3 phía còn lại.'],
      ['Lắp ráp.', 'Khối đế → viền giữ iPad. Ghép 4 hình thang bằng băng dính trong, dán chân đệm, đặt đúng tâm màn hình (đánh dấu tâm trên web để căn).'],
    ];
  }
  document.getElementById('tieuDe').textContent = tieuDe;
  document.getElementById('phuDe').textContent = phu;
  document.getElementById('banSo').textContent = ban;
  document.title = tieuDe;
  let h = '<tr><th>#</th><th>Chi tiết</th><th>Vật liệu</th><th>Kích thước (mm)</th><th>SL</th><th>Ghi chú</th></tr>';
  for (const [so, ten, vl, kt, sl, gc] of hang) {
    if (ten === 'Phụ kiện') { h += `<tr><td class="so"><i>·</i></td><td>${ten}</td><td colspan="4">${vl}</td></tr>`; continue; }
    h += `<tr><td class="so"><i>${so}</i></td><td>${ten}</td><td>${vl}</td><td class="kt">${kt}</td><td class="sl">${sl}</td><td>${gc}</td></tr>`;
  }
  document.getElementById('bang').innerHTML = h;
  document.getElementById('ghiChu').innerHTML = ghi.map(([a, b]) => `<p><b>${a}</b> ${b}</p>`).join('');
}

document.fonts.ready.then(() => {
  dienChu();
  veMatCat();
  veHinhChieu();
  ve3D();
  window.__xong = true;
});
