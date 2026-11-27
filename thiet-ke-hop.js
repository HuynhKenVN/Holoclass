// Bản thiết kế hộp hologram HoloClass (đơn vị mm).
// Trục: X = chiều rộng (trái → phải), Y = chiều cao, Z = chiều sâu (0 = mặt sau, tăng về phía người xem).
import * as THREE from 'three';

const KT = {
  W: 262, D: 186, H: 180, T: 2,          // hộp: rộng, sâu, cao vách, dày mica trong 2 mm
  F: 5,                                   // fomex đen 5 mm (đế + nắp)
  deCao: 100,                             // khối đế cao 100 mm, chứa điện thoại
  napZ0: -3, napZ1: 189,                  // nắp 262 × 192
  cuaSo: [15, 247, 12, 174],              // cửa sổ nắp X0, X1, Z0, Z1
  oIpad: [5, 257, 2, 184],                // ô giữ iPad 252 × 182
  ipad: [7, 255, 3.5, 182.5], ipadDay: 6, // iPad 11" ~ 248 × 179 × 6
  vienCao: 6,
  dt: { x0: 51, x1: 211, y0: -95, y1: -20, z0: 171, z1: 179 },  // điện thoại 160 × 75 × 8, nằm ngang dựng đứng
  ong: { x: 196, y: -32 },                // tâm ống kính camera sau
  khe: { x0: 176, x1: 216, y0: -40, y1: -24 },                    // khe camera 40 × 16 ở mặt trước đế
  kheBen: { z0: 167, z1: 181, y0: -95, y1: -15 },                   // khe luồn điện thoại 80 × 14 ở mặt bên phải
};
const MUC = '#1d2733', NHAT = '#6b7785', XANH = '#0a84c6', CAM = '#e8730c';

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
const chu = (svg, x, y, s, them = {}) =>
  el(svg, 'text', { x, y, 'font-size': 12, fill: MUC, ...them }, s);
function hcn(svg, x0, y0, x1, y1, them) {
  return el(svg, 'rect', { x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0), ...them });
}
function muiTen(svg, id, mau) {
  const defs = svg.querySelector('defs') || el(svg, 'defs', {});
  const m = el(defs, 'marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  el(m, 'path', { d: 'M0,1 L10,5 L0,9 z', fill: mau });
}
// Đường kích thước giữa hai điểm (pixel), lệch ra một đoạn `lech` theo pháp tuyến.
function kichThuoc(svg, p1, p2, lech, nhan) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy);
  const nx = -dy / L, ny = dx / L;
  const a = [p1[0] + nx * lech, p1[1] + ny * lech], b = [p2[0] + nx * lech, p2[1] + ny * lech];
  const s = Math.sign(lech) || 1;
  net(svg, [[p1[0] + nx * s * 3, p1[1] + ny * s * 3], [a[0] + nx * s * 5, a[1] + ny * s * 5]], NHAT, 0.7);
  net(svg, [[p2[0] + nx * s * 3, p2[1] + ny * s * 3], [b[0] + nx * s * 5, b[1] + ny * s * 5]], NHAT, 0.7);
  el(svg, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: NHAT, 'stroke-width': 0.8, 'marker-start': 'url(#kt)', 'marker-end': 'url(#kt)' });
  let goc = Math.atan2(dy, dx) * 180 / Math.PI;
  if (goc > 90) goc -= 180; if (goc <= -90) goc += 180;
  const mx = (a[0] + b[0]) / 2 + nx * s * 8, my = (a[1] + b[1]) / 2 + ny * s * 8;
  el(svg, 'text', { x: mx, y: my, 'font-size': 11.5, 'font-family': 'Mono, Consolas, monospace', fill: MUC, 'text-anchor': 'middle',
    'dominant-baseline': 'middle', transform: `rotate(${goc} ${mx} ${my})`, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 }, nhan);
}
function chuanBi(svg) {
  muiTen(svg, 'kt', NHAT);
  muiTen(svg, 'tia', XANH);
  const defs = svg.querySelector('defs');
  const p = el(defs, 'pattern', { id: 'gach', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
  el(p, 'rect', { width: 5, height: 5, fill: '#2a2f37' });
  el(p, 'line', { x1: 0, y1: 0, x2: 0, y2: 5, stroke: '#4a525e', 'stroke-width': 1.6 });
}
function nhanDan(svg, x, y, tx, ty, s, mau = MUC, canh = 'start') {
  net(svg, [[x, y], [tx, ty]], mau, 0.8);
  el(svg, 'circle', { cx: x, cy: y, r: 2.2, fill: mau });
  chu(svg, tx + (canh === 'start' ? 4 : -4), ty + 4, s, { 'text-anchor': canh, fill: mau, 'font-size': 12 });
}

// ---------------------------------------------------------------- MẶT CẮT
function veMatCat() {
  const svg = document.getElementById('svgCat'); chuanBi(svg);
  const s = 1.15, ox = 112, oy = 312;
  const P = (z, y) => [ox + z * s, oy - y * s];
  const { T, F, H, D } = KT, c = H + T;   // mặt hắt: Y + Z = c
  const den = { fill: 'url(#gach)', stroke: MUC, 'stroke-width': 1.2 };
  const trong = { fill: '#d7eefa', stroke: '#3d7fa6', 'stroke-width': 1.2 };

  // mặt bàn
  const E = KT.deCao;
  net(svg, [P(-30, -E), P(560, -E)], '#9aa5b1', 1);
  // khối đế: mặt trên (= đáy hộp), mặt đáy, mặt sau, mặt trước có khe camera
  hcn(svg, ...P(0, -F), ...P(D, 0), den);
  hcn(svg, ...P(0, -E), ...P(D, -E + F), den);
  hcn(svg, ...P(0, -E + F), ...P(F, -F), den);
  hcn(svg, ...P(D - F, -E + F), ...P(D, KT.khe.y0), den);
  hcn(svg, ...P(D - F, KT.khe.y1), ...P(D, -F), den);
  // ray giữ điện thoại (dưới + trên) sau lưng điện thoại; mặt trước đế làm thành khe phía trước
  hcn(svg, ...P(165, -E + F), ...P(170, -E + F + 8), den); hcn(svg, ...P(165, -F - 8), ...P(170, -F), den);
  hcn(svg, ...P(KT.dt.z0, KT.dt.y0), ...P(KT.dt.z1, KT.dt.y1), { fill: '#3a3f47', stroke: MUC, 'stroke-width': 1.2, rx: 2 });
  hcn(svg, ...P(KT.dt.z1, KT.ong.y - 6), ...P(KT.dt.z1 + 2, KT.ong.y + 6), { fill: MUC });
  // hộp: mặt sau, mặt trước, nắp
  hcn(svg, ...P(0, 0), ...P(T, H), trong);
  hcn(svg, ...P(D - T, 0), ...P(D, H), trong);
  hcn(svg, ...P(KT.napZ0, H), ...P(KT.cuaSo[2], H + F), den);
  hcn(svg, ...P(KT.cuaSo[3], H), ...P(KT.napZ1, H + F), den);
  // iPad đặt thẳng lên nắp (không viền)
  hcn(svg, ...P(KT.ipad[2], H + F), ...P(KT.ipad[3], H + F + KT.ipadDay), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.2, rx: 2 });
  net(svg, [P(KT.ipad[2] + 6, H + F + 0.6), P(KT.ipad[3] - 6, H + F + 0.6)], XANH, 2.4);
  // tấm hắt 45° (mặt phẳng Y + Z = c)
  net(svg, [P(T, H), P(c, 0)], '#3d7fa6', 3.2);
  net(svg, [P(T + 4, H), P(c, 4)], '#2a2f37', 0.8, { 'stroke-dasharray': '3 3' });
  const goc = P(c, 0);
  el(svg, 'path', { d: `M ${goc[0] - 40} ${goc[1]} A 40 40 0 0 1 ${goc[0] - 28.3} ${goc[1] - 28.3}`, fill: 'none', stroke: MUC, 'stroke-width': 1 });
  chu(svg, goc[0] - 62, goc[1] - 14, '45°', { 'font-family': 'Mono', 'font-size': 13 });

  // vùng nhìn của camera sau: nhìn thẳng ra trước, nửa góc dọc ~25°
  const cam = [D, KT.ong.y], xa = 520, nua = 25 * Math.PI / 180;
  const tren = [xa, cam[1] + (xa - D) * Math.tan(nua)];
  const chamBan = D + (cam[1] + E) / Math.tan(nua);
  el(svg, 'polygon', { points: [cam, tren, [xa, -E], [chamBan, -E]].map(q => P(...q).join(',')).join(' '), fill: CAM, 'fill-opacity': 0.12 });
  net(svg, [P(...tren), P(...cam), P(chamBan, -E)], CAM, 1.1, { 'stroke-dasharray': '6 4' });
  net(svg, [P(...cam), P(xa, cam[1])], CAM, 0.8, { 'stroke-dasharray': '2 3' });
  el(svg, 'circle', { cx: P(...cam)[0], cy: P(...cam)[1], r: 3.4, fill: CAM, stroke: '#fff', 'stroke-width': 1 });
  const nv = P(440, 20);
  chu(svg, nv[0], nv[1] - 6, 'Vùng cử chỉ  →', { fill: CAM, 'font-weight': 700, 'text-anchor': 'middle' });
  chu(svg, nv[0], nv[1] + 10, 'cách hộp 0,5–2 m', { fill: CAM, 'text-anchor': 'middle', 'font-size': 11 });

  // tia sáng: điểm màn hình (z0, 183) → tấm hắt → mắt; ảnh ảo ở mặt phẳng Z = 0
  const mat = [520, 92], yMan = H + F;
  const vAo = [];
  for (const z0 of [40, 93, 146]) {
    const V = [c - yMan, c - z0], t = (c - V[0] - V[1]) / ((mat[0] - V[0]) + (mat[1] - V[1]));
    const Pz = V[0] + (mat[0] - V[0]) * t, Py = V[1] + (mat[1] - V[1]) * t;
    net(svg, [P(z0, yMan), P(Pz, Py)], XANH, 1.3);
    el(svg, 'line', { x1: P(Pz, Py)[0], y1: P(Pz, Py)[1], x2: P(...mat)[0] - 10, y2: P(...mat)[1], stroke: XANH, 'stroke-width': 1.3, 'marker-end': 'url(#tia)' });
    net(svg, [P(...V), P(Pz, Py)], XANH, 0.8, { 'stroke-dasharray': '3 3', opacity: 0.6 });
    vAo.push(V);
  }
  net(svg, [P(c - yMan, c - 12), P(c - yMan, c - 174)], XANH, 3, { 'stroke-dasharray': '1 4', 'stroke-linecap': 'round' });
  // mắt người xem
  const m = P(...mat);
  el(svg, 'path', { d: `M ${m[0] - 4} ${m[1]} q 14 -12 28 0 q -14 12 -28 0 z`, fill: '#fff', stroke: MUC, 'stroke-width': 1.3 });
  el(svg, 'circle', { cx: m[0] + 8, cy: m[1], r: 3.5, fill: MUC });
  chu(svg, m[0] + 10, m[1] + 26, 'Người xem', { 'font-size': 12, 'text-anchor': 'middle' });

  // nhãn
  nhanDan(svg, ...P(120, H + F + 6), P(150, 236)[0], P(150, 236)[1], 'iPad 11" úp màn hình xuống', MUC);
  nhanDan(svg, ...P(1.5, 172), P(-55, 236)[0], P(-55, 236)[1], 'Mặt sau trong', '#3d7fa6');
  nhanDan(svg, ...P(D - 1.5, 168), P(D, 168)[0] + 50, P(D, 222)[1], 'Mặt trước trong', '#3d7fa6');
  const halo = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 };
  const mh = P(100, 83);
  chu(svg, mh[0] - 9, mh[1] + 9, 'Tấm hắt 45° · mica trong', { fill: '#3d7fa6', 'text-anchor': 'middle', transform: `rotate(45 ${mh[0] - 9} ${mh[1] + 9})`, 'font-weight': 700, ...halo });
  const ma = P(14, 92);
  chu(svg, ma[0], ma[1], 'Ảnh ảo hiện sát mặt sau', { fill: XANH, 'text-anchor': 'middle', transform: `rotate(-90 ${ma[0]} ${ma[1]})`, 'font-size': 11.5, ...halo });
  const kd = P(90, -50);
  chu(svg, kd[0], kd[1], 'Khối đế rỗng (fomex đen 5 mm)', { 'text-anchor': 'middle', fill: NHAT, 'font-size': 11.5 });
  nhanDan(svg, ...P(KT.dt.z0, -66), P(150, -72)[0] - 4, P(150, -72)[1], 'Điện thoại dựng đứng', MUC, 'end');
  nhanDan(svg, ...P(167.5, -E + F + 6), P(215, -92)[0], P(215, -92)[1], 'Ray giữ điện thoại, khe 11 mm', MUC);
  nhanDan(svg, ...P(D + 1, KT.ong.y + 3), P(225, 30)[0], P(225, 30)[1], 'Khe camera ở mặt trước đế', CAM);

  // kích thước
  kichThuoc(svg, P(0, -E), P(0, H + F + KT.ipadDay), -46, String(E + H + F + KT.ipadDay));
  kichThuoc(svg, P(0, 0), P(0, H), -22, String(H));
  kichThuoc(svg, P(0, -E), P(0, 0), -22, String(E));
  kichThuoc(svg, P(0, -E), P(D, -E), 18, String(D));
  kichThuoc(svg, P(KT.napZ0, H + F + KT.ipadDay), P(KT.napZ1, H + F + KT.ipadDay), -14, '192 (nắp)');
  kichThuoc(svg, P(D, -E), P(D, KT.ong.y), 14, String(E + KT.ong.y));
}

// ---------------------------------------------------------------- HÌNH CHIẾU
function veHinhChieu() {
  const svg = document.getElementById('svgChieu'); chuanBi(svg);
  const s = 0.8, { W, H, T, F } = KT, E = KT.deCao;
  const den = { fill: 'url(#gach)', stroke: MUC, 'stroke-width': 1.1 };
  const trong = { fill: '#eef8fd', stroke: '#3d7fa6', 'stroke-width': 1.1 };
  const an = { fill: 'none', stroke: '#c9ced6', 'stroke-width': 1, 'stroke-dasharray': '5 3' };

  // --- hình chiếu đứng (nhìn từ mặt trước)
  let ox = 80, oy = 226;
  let P = (x, y) => [ox + x * s, oy - y * s];
  chu(svg, ox, 34, 'Nhìn từ phía trước', { fill: NHAT, 'font-size': 12 });
  hcn(svg, ...P(0, -E), ...P(W, 0), den);
  hcn(svg, ...P(KT.dt.x0, KT.dt.y0), ...P(KT.dt.x1, KT.dt.y1), an);
  el(svg, 'rect', { x: P(KT.khe.x0, 0)[0], y: P(0, KT.khe.y1)[1], width: (KT.khe.x1 - KT.khe.x0) * s, height: (KT.khe.y1 - KT.khe.y0) * s, rx: 6, fill: '#fff', stroke: MUC, 'stroke-width': 1 });
  const camF = P(KT.ong.x, KT.ong.y);
  el(svg, 'circle', { cx: camF[0], cy: camF[1], r: 3.2, fill: CAM, stroke: '#fff', 'stroke-width': 1 });
  hcn(svg, ...P(0, 0), ...P(W, H), trong);
  hcn(svg, ...P(T, 2), ...P(W - T, H - 2), { fill: '#d7eefa', stroke: '#3d7fa6', 'stroke-width': 0.8, 'stroke-dasharray': '4 3' });
  hcn(svg, ...P(0, H), ...P(W, H + F), den);
  hcn(svg, ...P(KT.ipad[0], H + F), ...P(KT.ipad[1], H + F + KT.ipadDay), { fill: '#b8bec7', stroke: MUC, 'stroke-width': 1.1, rx: 2 });
  chu(svg, ...P(W / 2, 90), 'tấm hắt 45° (nhìn xuyên)', { fill: '#3d7fa6', 'text-anchor': 'middle', 'font-size': 11 });
  chu(svg, ...P(105, -52), 'điện thoại bên trong', { fill: '#e6e9ed', 'text-anchor': 'middle', 'font-size': 10.5 });
  nhanDan(svg, camF[0] + 16, camF[1] + 6, P(W, 0)[0] + 40, P(0, -60)[1], 'khe camera 40 × 16', CAM);
  kichThuoc(svg, P(0, -E), P(W, -E), 20, '262');
  kichThuoc(svg, P(W, -E), P(W, H + F + KT.ipadDay), 24, String(E + H + F + KT.ipadDay));
  kichThuoc(svg, P(0, -E), P(0, 0), -18, String(E));
  kichThuoc(svg, P(KT.ong.x, 0), P(W, 0), -10, '66');

  // --- hình chiếu bằng (nhìn từ trên xuống, mặt trước ở dưới)
  ox = 470; oy = 70;
  P = (x, z) => [ox + x * s, oy + (z + 3) * s];
  chu(svg, ox, 34, 'Nhìn từ trên xuống', { fill: NHAT, 'font-size': 12 });
  hcn(svg, ...P(0, KT.napZ0), ...P(W, KT.napZ1), den);
  hcn(svg, ...P(KT.ipad[0], KT.ipad[2]), ...P(KT.ipad[1], KT.ipad[3]), { fill: '#c9ced6', stroke: MUC, 'stroke-width': 1.1, rx: 8 });
  hcn(svg, ...P(KT.cuaSo[0], KT.cuaSo[2]), ...P(KT.cuaSo[1], KT.cuaSo[3]), { fill: 'none', stroke: MUC, 'stroke-width': 0.8, 'stroke-dasharray': '5 3' });
  chu(svg, ...P(W / 2, 70), 'iPad (mặt lưng)', { 'text-anchor': 'middle', 'font-size': 11.5 });
  chu(svg, ...P(W / 2, 88), 'cửa sổ nắp 232 × 162 (nét đứt)', { 'text-anchor': 'middle', 'font-size': 10.5, fill: NHAT });
  // điện thoại trong đế (khuất) + khe luồn bên phải
  hcn(svg, ...P(KT.dt.x0, KT.dt.z0), ...P(KT.dt.x1, KT.dt.z1), { fill: 'none', stroke: CAM, 'stroke-width': 1.2, 'stroke-dasharray': '5 3' });
  hcn(svg, ...P(W - 1, KT.kheBen.z0), ...P(W + 2, KT.kheBen.z1), { fill: CAM });
  nhanDan(svg, ...P(W + 2, 175), P(200, 248)[0], P(200, 248)[1], 'khe luồn điện thoại', CAM);
  nhanDan(svg, ...P(KT.dt.x0 + 40, KT.dt.z1 + 1), P(60, 225)[0], P(60, 225)[1], 'điện thoại trong đế (nét đứt cam)', CAM, 'start');
  kichThuoc(svg, P(0, KT.napZ0), P(W, KT.napZ0), -12, '262');
  kichThuoc(svg, P(0, KT.napZ0), P(0, KT.napZ1), 14, '192');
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
  rad.addColorStop(0, 'rgba(255,90,140,0.55)'); rad.addColorStop(1, 'rgba(255,60,120,0)');
  g.fillStyle = rad; g.fillRect(0, 0, 512, 512);
  g.shadowColor = '#ff5d8f'; g.shadowBlur = 40;
  tim(g, 256, 270, 150); g.fillStyle = '#ff4f86'; g.fill();
  g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#ffd1df'; tim(g, 256, 270, 150); g.stroke();
  g.lineWidth = 10; g.strokeStyle = '#ffb0c8';
  g.beginPath(); g.moveTo(220, 150); g.bezierCurveTo(210, 90, 250, 70, 270, 60); g.stroke();
  g.beginPath(); g.moveTo(300, 160); g.bezierCurveTo(320, 100, 350, 90, 370, 92); g.stroke();
  return new THREE.CanvasTexture(c);
}

function ve3D() {
  const khung = document.getElementById('o3d');
  const Wp = khung.clientWidth, Hp = khung.clientHeight;
  const canvas = document.getElementById('canvas3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(Wp, Hp);
  renderer.setClearColor(0xffffff);
  renderer.sortObjects = true;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const den = new THREE.DirectionalLight(0xffffff, 1.6); den.position.set(400, 700, 500); scene.add(den);

  const goc = new THREE.Group(); scene.add(goc);
  const vlDen = new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.45, metalness: 0.05 });
  const vlTrong = new THREE.MeshPhysicalMaterial({ color: 0xcfe9f7, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const vlHat = new THREE.MeshPhysicalMaterial({ color: 0x8fd0f5, transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });

  function khoi(x0, x1, y0, y1, z0, z1, vl, vien = 0x1d2733) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    const m = new THREE.Mesh(g, vl);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    goc.add(m);
    if (vien != null) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: vien, transparent: true, opacity: vl.transparent ? 0.75 : 0.9 }));
      l.position.copy(m.position); goc.add(l);
    }
    return m;
  }
  const { W, H, T, F, D } = KT;
  // 1 khối đế 100 mm: mặt trên, đáy, sau, hai bên (bên phải có khe), mặt trước có khe camera
  const E = KT.deCao, kb = KT.kheBen, kh = KT.khe;
  khoi(0, W, -F, 0, 0, D, vlDen, 0x000000);
  khoi(0, W, -E, -E + F, 0, D, vlDen, 0x000000);
  khoi(0, W, -E + F, -F, 0, F, vlDen, 0x000000);
  khoi(0, F, -E + F, -F, F, D - F, vlDen, 0x000000);
  khoi(W - F, W, -E + F, -F, F, kb.z0, vlDen, 0x000000);
  khoi(W - F, W, kb.y1, -F, kb.z0, D - F, vlDen, 0x000000);
  khoi(0, W, -E + F, kh.y0, D - F, D, vlDen, 0x000000);
  khoi(0, W, kh.y1, -F, D - F, D, vlDen, 0x000000);
  khoi(0, kh.x0, kh.y0, kh.y1, D - F, D, vlDen, 0x000000);
  khoi(kh.x1, W, kh.y0, kh.y1, D - F, D, vlDen, 0x000000);
  // điện thoại bên trong (lưng + cụm camera nhìn qua khe)
  khoi(KT.dt.x0, KT.dt.x1, KT.dt.y0, KT.dt.y1, KT.dt.z0, KT.dt.z1, new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.4, metalness: 0.5 }), 0x2b2f36);
  khoi(KT.ong.x - 14, KT.ong.x + 14, KT.ong.y - 7, KT.ong.y + 7, KT.dt.z1, KT.dt.z1 + 2, new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.3 }), null);
  const ongK = new THREE.Mesh(new THREE.CircleGeometry(4, 24), new THREE.MeshBasicMaterial({ color: CAM }));
  ongK.position.set(KT.ong.x, KT.ong.y, KT.dt.z1 + 2.1); goc.add(ongK);
  khoi(0, W, 0, H, 0, T, vlTrong, 0x3d7fa6);                            // 2 mặt sau trong
  khoi(0, T, 0, H, T, D - T, vlTrong, 0x3d7fa6);                        // 4 mặt bên trái
  khoi(W - T, W, 0, H, T, D - T, vlTrong, 0x3d7fa6);                    // 4 mặt bên phải
  // 5 nắp có cửa sổ
  const [cx0, cx1, cz0, cz1] = KT.cuaSo, n0 = KT.napZ0, n1 = KT.napZ1;
  khoi(0, W, H, H + F, n0, cz0, vlDen, 0x000000);
  khoi(0, W, H, H + F, cz1, n1, vlDen, 0x000000);
  khoi(0, cx0, H, H + F, cz0, cz1, vlDen, 0x000000);
  khoi(cx1, W, H, H + F, cz0, cz1, vlDen, 0x000000);
  const yv = H + F;
  // iPad úp
  const ip = khoi(KT.ipad[0], KT.ipad[1], yv, yv + KT.ipadDay, KT.ipad[2], KT.ipad[3],
    new THREE.MeshStandardMaterial({ color: 0xaeb4bc, roughness: 0.35, metalness: 0.6 }), 0x55606c);
  // logo nhỏ mặt lưng iPad
  const logo = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshStandardMaterial({ color: 0x8b929b, metalness: 0.7, roughness: 0.3 }));
  logo.rotation.x = -Math.PI / 2; logo.position.set(W / 2, yv + KT.ipadDay + 0.2, 93); goc.add(logo);
  // camera iPad
  const camIp = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.5, 24), vlDen);
  camIp.position.set(KT.ipad[0] + 14, yv + KT.ipadDay + 0.6, KT.ipad[2] + 14); goc.add(camIp);
  void ip;

  // 8 ray đỡ + 7 tấm hắt 45°
  const raiG = new THREE.BoxGeometry(T, 10, 250);
  for (const x of [T + 1, W - T - 1]) for (const d of [-6.25, 6.25]) {
    const r = new THREE.Mesh(raiG, vlHat);
    r.rotation.x = Math.PI / 4;
    r.position.set(x, 90 + d * Math.SQRT1_2, 92 + d * Math.SQRT1_2);
    goc.add(r);
  }
  const hatG = new THREE.PlaneGeometry(254, 252);
  const hat = new THREE.Mesh(hatG, vlHat);
  hat.rotation.x = -Math.PI / 4; hat.position.set(W / 2, 90, 92); goc.add(hat);
  const hatVien = new THREE.LineSegments(new THREE.EdgesGeometry(hatG), new THREE.LineBasicMaterial({ color: 0x1c7fb8 }));
  hatVien.rotation.copy(hat.rotation); hatVien.position.copy(hat.position); goc.add(hatVien);

  // ảnh ảo: quả tim phát sáng sát mặt sau
  const anh = new THREE.Mesh(new THREE.PlaneGeometry(150, 150),
    new THREE.MeshBasicMaterial({ map: anhTim(), transparent: true, depthWrite: false, blending: THREE.NormalBlending }));
  anh.position.set(W / 2, 92, 8); goc.add(anh);

  // 3 mặt trước (vẽ sau cùng để trong suốt đúng)
  khoi(0, W, 0, H, D - T, D, vlTrong, 0x3d7fa6);

  // vùng nhìn camera sau: nón nằm ngang hướng ra trước
  const camW = new THREE.Vector3(KT.ong.x, KT.ong.y, D);
  const nua = 30 * Math.PI / 180, cao = 170;
  const nonG = new THREE.ConeGeometry(Math.tan(nua) * cao, cao, 48, 1, true).translate(0, -cao / 2, 0).rotateX(Math.PI);
  const non = new THREE.Mesh(nonG, new THREE.MeshBasicMaterial({ color: CAM, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }));
  non.position.copy(camW); non.rotation.x = Math.PI / 2; scene.add(non);
  const nonVien = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(Math.tan(nua) * cao, cao, 12, 1, true).translate(0, -cao / 2, 0).rotateX(Math.PI), 1),
    new THREE.LineDashedMaterial({ color: CAM, dashSize: 6, gapSize: 5, transparent: true, opacity: 0.55 }));
  nonVien.computeLineDistances(); nonVien.position.copy(camW); nonVien.rotation.x = Math.PI / 2; scene.add(nonVien);
  const vong = new THREE.Mesh(new THREE.RingGeometry(Math.tan(nua) * cao - 0.8, Math.tan(nua) * cao + 0.8, 64),
    new THREE.MeshBasicMaterial({ color: CAM, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  vong.position.set(camW.x, camW.y, D + cao); scene.add(vong);

  // camera trực giao nhìn chéo từ trước – phải – trên
  const tam = new THREE.Vector3(W / 2 + 10, 50, 190);
  const kich = 310, tl = Wp / Hp;
  const camera = new THREE.OrthographicCamera(-kich * tl, kich * tl, kich, -kich, 1, 5000);
  camera.position.copy(tam).add(new THREE.Vector3(0.85, 0.62, 1.3).normalize().multiplyScalar(1500));
  camera.lookAt(tam);
  camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  renderer.render(scene, camera);

  // nhãn chú thích
  const svg = document.getElementById('nhan3d'); svg.setAttribute('width', Wp); svg.setAttribute('height', Hp);
  const chieu = (x, y, z, obj) => {
    const v = new THREE.Vector3(x, y, z); if (obj) obj.localToWorld(v);
    v.project(camera); return [(v.x + 1) / 2 * Wp, (1 - v.y) / 2 * Hp];
  };
  const nhan = (p, dx, dy, so, ten, mau = MUC) => {
    const [x, y] = p, tx = x + dx, ty = y + dy, trai = dx < 0;
    el(svg, 'line', { x1: x, y1: y, x2: tx, y2: ty, stroke: mau, 'stroke-width': 0.9 });
    el(svg, 'circle', { cx: x, cy: y, r: 2.6, fill: mau });
    const nx = tx + (trai ? -14 : 14);
    if (so) {
      el(svg, 'circle', { cx: nx, cy: ty, r: 10.5, fill: mau });
      el(svg, 'text', { x: nx, y: ty + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11.5, 'font-family': 'Mono' }, so);
    }
    el(svg, 'text', { x: nx + (so ? (trai ? -16 : 16) : 0), y: ty + 4.5, 'text-anchor': trai ? 'end' : 'start', fill: mau, 'font-size': 13.5,
      'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }, ten);
  };
  // nhãn đặt theo hai cột cố định để không đè nhau
  const L = 215, R = 690;
  const at = (p, tx, ty, so, ten, mau) => nhan(p, tx - p[0], ty - p[1], so, ten, mau);
  at(chieu(W / 2 - 20, H + T + KT.ipadDay, 60), L, 60, null, 'iPad 11" úp màn hình xuống');
  at(chieu(2, H + F, 140), L, 120, '5', 'Nắp fomex khoét cửa sổ');
  at(chieu(W / 2 + 20, 70, 8), L, 200, null, 'Ảnh ảo 3D', '#d23a6b');
  at(chieu(KT.ong.x, KT.ong.y, D + 2), L, 450, null, 'Khe camera (camera sau)', CAM);
  at(chieu(camW.x - Math.tan(nua) * cao, camW.y, D + cao), L, 520, null, 'Vùng cử chỉ 0,5–2 m', CAM);
  at(chieu(30, -E / 2, D), L, 590, '1', 'Khối đế fomex cao 100 mm');
  at(chieu(W - 1, 150, 1.5), R, 150, '2', 'Mặt sau trong');
  at(chieu(W - T - 2, 120, 63), R, 230, '7', 'Ray đỡ (mica trong)');
  at(chieu(W, 60, 110), R, 320, '4', 'Mặt bên trong');
  at(chieu(W / 2 + 50, 45, 138), R, 395, '6', 'Tấm hắt 45°');
  at(chieu(150, 25, D), R, 460, '3', 'Mặt trước trong');
  at(chieu(W, (KT.kheBen.y0 + KT.kheBen.y1) / 2, (KT.kheBen.z0 + KT.kheBen.z1) / 2), R, 560, null, 'Khe luồn điện thoại');
}

document.fonts.ready.then(() => {
  veMatCat();
  veHinhChieu();
  ve3D();
  document.title = 'xong';
  window.__xong = true;
});
