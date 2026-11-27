// Hướng dẫn lắp ráp hộp hologram HoloClass bản 02 (fomex đen 5 mm + mica trong 2 mm). Đơn vị mm.
// Trục: X = rộng, Y = cao (0 = mặt trên đế), Z = sâu (0 = phía sau, tăng về phía người xem).
import * as THREE from 'three';

const MUC = '#1d2733', NHAT = '#6b7785', CAM = '#e8730c';
const W = 262, D = 186, F = 5, M = 2, H = 180;
const DT = { x0: 51, x1: 211, y0: -95, y1: -20, z0: 171, z1: 179 };   // điện thoại 160 × 75 × 8

// ---------------------------------------------------------------- chi tiết
// mỗi chi tiết: danh sách khối [x0,x1,y0,y1,z0,z1] + loại vật liệu
const CT = {
  day:     { vl: 'fomex', khoi: [[0, W, -100, -95, 0, D]] },
  sauDe:   { vl: 'fomex', khoi: [[0, W, -95, -5, 0, F]] },
  truocDe: { vl: 'fomex', khoi: [[0, W, -95, -40, D - F, D], [0, W, -24, -5, D - F, D], [0, 176, -40, -24, D - F, D], [216, W, -40, -24, D - F, D]] },
  benTrai: { vl: 'fomex', khoi: [[0, F, -95, -5, F, D - F]] },
  benPhai: { vl: 'fomex', khoi: [[W - F, W, -95, -5, F, 167], [W - F, W, -15, -5, 167, D - F]] },
  rayDuoi: { vl: 'fomex', khoi: [[F, W - F, -95, -87, 165, 170], [46, 51, -95, -87, 170, 181]] },
  matDe:   { vl: 'fomex', khoi: [[0, W, -5, 0, 0, D], [F, W - F, -13, -5, 165, 170]] },
  chan:    { vl: 'cao su', tru: [[14, 14], [W - 14, 14], [14, D - 14], [W - 14, D - 14]] },
  nhung:   { vl: 'nhung', khoi: [[M, W - M, 0, 0.6, M, D - M]] },
  sauHop:  { vl: 'mica', khoi: [[0, W, 0, H, 0, M]] },
  benHop:  { vl: 'mica', khoi: [[0, M, 0, H, M, D - M], [W - M, W, 0, H, M, D - M]] },
  truocHop:{ vl: 'mica', khoi: [[0, W, 0, H, D - M, D]] },
  ray:     { vl: 'ray' },
  hat:     { vl: 'hat' },
  nap:     { vl: 'fomex', khoi: [[0, W, H, H + F, -3, 12], [0, W, H, H + F, 174, 189], [0, 15, H, H + F, 12, 174], [247, W, H, H + F, 12, 174]] },
  ipad:    { vl: 'ipad', khoi: [[7, 255, H + F + 1, H + F + 7, 3.5, 182.5]] },
  dt:      { vl: 'dt', khoi: [[DT.x0, DT.x1, DT.y0, DT.y1, DT.z0, DT.z1]] },
  tim:     { vl: 'tim' },
};

// ---------------------------------------------------------------- các bước
const DE = ['day', 'sauDe', 'truocDe', 'benTrai', 'benPhai', 'rayDuoi', 'matDe', 'chan'];
const BUOC = [
  { ten: 'Cắt các tấm theo sơ đồ', cat: true, keo: [],
    mo: ['Fomex: rạch dao rọc giấy theo thước sắt. Mica: rạch dao móc 8–10 lần rồi bẻ, giữ màng bảo vệ.',
         'Khoét khe camera 40 × 16, rãnh 80 × 14 (từ mép dưới), cửa sổ nắp 232 × 162.',
         'Dải hẹp: 2 ray fomex 252 × 8, khối chặn; 5 ray mica 250 × 10.'] },
  { ten: 'Dựng ba mặt đầu của đế', keo: ['502'], tam: 'de',
    co: ['day'], moi: [['sauDe', [0, 0, -40]], ['truocDe', [0, 0, 40]], ['benTrai', [-40, 0, 0]]],
    nhan: [[[196, -32, D], 30, 60, 'khe camera 40 × 16'], [[131, -98, 90], -40, 70, 'đáy 262 × 186']],
    mo: ['Dán mặt sau, mặt trước (có khe camera) và mặt bên trái lên đáy, mép ngoài trùng mép đáy.',
         'Ướm, căn vuông bằng ê ke, giữ bằng băng keo trong rồi mới chấm keo 502.'] },
  { ten: 'Ray giữ điện thoại và mặt bên phải', keo: ['502'], tam: 'de', xuyen: true, tamXem: [W / 2 + 35, -45, 100], kich: 215,
    co: ['day', 'sauDe', 'truocDe', 'benTrai'], moi: [['rayDuoi', [0, 25, 0]], ['benPhai', [55, 0, 0]]],
    nhan: [[[131, -91, 167], -40, -120, 'ray cách mặt trước 11 mm'], [[W + 55, -60, 174], 0, 75, 'rãnh luồn điện thoại'], [[48, -91, 175], -30, 60, 'khối chặn']],
    mo: ['Dán thanh ray 252 × 8 lên đáy, mặt trước ray cách mặt trong của mặt trước đế 11 mm (khe cho điện thoại).',
         'Dán khối chặn ở đầu trái để ống kính dừng đúng khe camera.',
         'Dán mặt bên phải, rãnh 80 × 14 quay xuống dưới, sát mặt trước.'] },
  { ten: 'Đậy mặt trên đế, dán chân', keo: ['502'], tam: 'de', xuyen: true, tamXem: [W / 2 + 15, -30, 100],
    co: ['day', 'sauDe', 'truocDe', 'benTrai', 'benPhai', 'rayDuoi'], moi: [['matDe', [0, 55, 0]], ['chan', [0, -18, 0]]],
    nhan: [[[131, 42, 167], -20, -85, 'ray trên dán dưới mặt đế']],
    mo: ['Dán thanh ray thứ hai vào mặt dưới tấm trên, đúng vị trí ray dưới.',
         'Thử luồn điện thoại qua rãnh trước khi dán: phải trượt êm, ống kính trùng khe.',
         'Đậy và dán mặt trên; dán 4 chân cao su dưới đáy.'] },
  { ten: 'Lót nhung, dựng 3 vách mica', keo: ['acrylic', '502'], tam: 'hop',
    co: DE, moi: [['nhung', [0, 0, 0]], ['sauHop', [0, 60, 0]], ['benHop', [0, 60, 0]]],
    nhan: [[[60, 1, 120], -60, 70, 'giấy nhung đen lót đáy'], [[W - 1, 120, 60], 20, -60, 'mặt bên 182 × 180']],
    mo: ['Dán giấy nhung đen lên phần mặt đế nằm trong hộp.',
         'Dán mặt sau 262 × 180 và hai mặt bên 182 × 180 với nhau bằng keo acrylic (mặt bên kẹp sau mặt sau).',
         'Đặt cụm vách lên đế, mép ngoài trùng mép đế, chấm 502 ở chân vách.'] },
  { ten: 'Dán ray đỡ tấm hắt 45°', keo: ['acrylic'], tam: 'hop',
    co: [...DE, 'nhung', 'sauHop', 'benHop'], moi: [['ray', [0, 0, 0]]],
    nhan: [[[W - 3, 150, 32], 10, -60, '2 thanh mỗi bên, khe 2,5 mm'], [[W - 3, 30, 152], 10, 70, 'chéo 45°']],
    mo: ['Kẻ đường chéo trên mặt trong mỗi mặt bên: từ góc trên phía sau xuống góc dưới phía trước.',
         'Dán 2 thanh ray mica song song hai bên đường kẻ, cách nhau 2,5 mm.',
         'Cắt một miếng bìa tam giác vuông cân 180 × 180 làm cữ cho đúng 45°.'] },
  { ten: 'Dán mặt trước', keo: ['acrylic', '502'], tam: 'hop',
    co: [...DE, 'nhung', 'sauHop', 'benHop', 'ray'], moi: [['truocHop', [0, 0, 70]]],
    nhan: [[[131, 120, D], 60, -60, 'mặt trước 262 × 180']],
    mo: ['Lau sạch mặt trong các vách, kiểm tra không còn bụi hay vệt keo.',
         'Dán mặt trước vào hai mặt bên (keo acrylic) và chân vách xuống đế (502).',
         'Chờ keo khô hẳn theo hướng dẫn trên lọ.'] },
  { ten: 'Trượt tấm hắt vào ray', keo: [], tam: 'hop',
    co: [...DE, 'nhung', 'sauHop', 'benHop', 'ray', 'truocHop'], moi: [['hat', [0, 55, -55]]], tamXem: [W / 2 + 10, 75, 80], kich: 240,
    nhan: [[[200, 150, 50], 20, -95, 'tấm hắt 254 × 252']],
    mo: ['Bóc màng bảo vệ một mặt, trượt tấm hắt vào khe ray từ phía trên, mặt đã bóc màng hướng lên trên.',
         'Không dán keo: để còn rút ra lau hoặc thay.',
         'Giữ màng mặt còn lại đến ngay trước buổi demo.'] },
  { ten: 'Đậy nắp, đặt iPad úp xuống', keo: [], tam: 'hop',
    co: [...DE, 'nhung', 'sauHop', 'benHop', 'ray', 'truocHop', 'hat'], moi: [['nap', [0, 40, 0]], ['ipad', [0, 85, 0]]], tamXem: [W / 2 + 10, 85, 100], kich: 240,
    nhan: [[[2, H + 42, 100], -10, 60, 'nắp, lót nhung mặt dưới'], [[200, H + 92, 40], 20, -40, 'iPad úp, màn hình xuống']],
    mo: ['Dán giấy nhung đen vào mặt dưới nắp quanh cửa sổ.',
         'Đậy nắp lên miệng hộp (không dán, để nhấc ra được).',
         'Dán 4 miếng silicon lên nắp, đặt iPad úp màn hình xuống, căn giữa cửa sổ.'] },
  { ten: 'Luồn điện thoại, chạy thử', keo: [], tam: 'hop',
    co: [...DE, 'nhung', 'sauHop', 'benHop', 'ray', 'truocHop', 'hat', 'nap', 'ipad', 'tim'], moi: [['dt', [130, 0, 0]]], tamXem: [W / 2 + 50, 45, 100], kich: 240,
    nhan: [[[W + 70, -55, 179], -20, 45, 'điện thoại, camera ra trước'], [[131, 92, 30], -40, -110, 'ảnh 3D hiện ở đây']],
    mo: ['Luồn điện thoại vào rãnh bên phải, camera sau hướng ra trước, đẩy đến khi chạm khối chặn.',
         'Cắm sạc cả hai máy; mở trang nhận cử chỉ trên điện thoại và web demo trên iPad (chế độ 1 góc nhìn, nền đen).',
         'Phòng tối, phía sau hộp là tường tối hoặc vải đen.'] },
];

// ---------------------------------------------------------------- sơ đồ cắt (bước 1)
const NS = 'http://www.w3.org/2000/svg';
function el(svg, ten, thuoc, chu) {
  const e = document.createElementNS(NS, ten);
  for (const k in thuoc) e.setAttribute(k, thuoc[k]);
  if (chu != null) e.textContent = chu;
  svg.appendChild(e); return e;
}
function veSoDoCat(svg) {
  const tam = [
    { ten: 'Fomex đen 5 mm · tấm tối thiểu 700 × 400', y: 2, mau: '#2a2e35', chu: '#e9ecf0', cao: 400, manh: [
      [0, 0, 262, 186, 'mặt trên đế'], [0, 186, 262, 186, 'đáy đế'], [262, 0, 262, 192, 'nắp 262×192'],
      [262, 192, 262, 90, 'trước đế'], [262, 282, 262, 90, 'sau đế'], [524, 0, 176, 90, 'bên trái'],
      [524, 90, 176, 90, 'bên phải'], [0, 374, 252, 8, ''], [0, 384, 252, 8, ''], [524, 184, 10, 11, '']] },
    { ten: 'Mica trong 2 mm · tấm tối thiểu 700 × 370', y: 160, mau: '#d7eefa', chu: '#1f5f86', cao: 370, manh: [
      [0, 0, 254, 252, 'tấm hắt 254×252'], [254, 0, 262, 180, 'mặt trước 262×180'], [254, 180, 262, 180, 'mặt sau 262×180'],
      [516, 0, 182, 180, 'bên 182×180'], [516, 180, 182, 180, 'bên 182×180'],
      [0, 256, 250, 10, ''], [0, 268, 250, 10, ''], [0, 280, 250, 10, ''], [0, 292, 250, 10, ''], [0, 304, 250, 10, '']] },
  ];
  const s = 0.34, ox = 22;
  for (const t of tam) {
    el(svg, 'text', { x: ox, y: t.y + 8, 'font-size': 11, 'font-weight': 700, fill: MUC }, t.ten);
    const oy = t.y + 16;
    el(svg, 'rect', { x: ox, y: oy, width: 700 * s, height: t.cao * s, fill: 'none', stroke: NHAT, 'stroke-dasharray': '4 3', 'stroke-width': 0.8 });
    for (const [x, y, w, h, ten] of t.manh) {
      el(svg, 'rect', { x: ox + x * s + 0.4, y: oy + y * s + 0.4, width: w * s - 0.8, height: h * s - 0.8, fill: t.mau, stroke: t.mau === '#d7eefa' ? '#3d7fa6' : '#000', 'stroke-width': 0.7 });
      if (ten) el(svg, 'text', { x: ox + (x + w / 2) * s, y: oy + (y + h / 2) * s + 3, 'font-size': 8.6, fill: t.chu, 'text-anchor': 'middle' }, ten);
    }
  }

}

// ---------------------------------------------------------------- dựng cảnh 3D
function anhTim() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(128, 128, 10, 128, 128, 125);
  rad.addColorStop(0, 'rgba(255,90,140,0.6)'); rad.addColorStop(1, 'rgba(255,60,120,0)');
  g.fillStyle = rad; g.fillRect(0, 0, 256, 256);
  const tim = (cx, cy, r) => { g.beginPath(); g.moveTo(cx, cy + r * 0.9);
    g.bezierCurveTo(cx - r * 1.4, cy, cx - r * 0.9, cy - r * 1.05, cx, cy - r * 0.45);
    g.bezierCurveTo(cx + r * 0.9, cy - r * 1.05, cx + r * 1.4, cy, cx, cy + r * 0.9); };
  g.shadowColor = '#ff5d8f'; g.shadowBlur = 20; tim(128, 136, 72); g.fillStyle = '#ff4f86'; g.fill();
  return new THREE.CanvasTexture(c);
}
const TIM = anhTim();

function vatLieu(vl, moi, xuyen) {
  const vien = moi ? 0xe8730c : null;
  switch (vl) {
    case 'fomex': return xuyen && !moi
      ? { m: new THREE.MeshStandardMaterial({ color: 0x25292f, roughness: 0.9, transparent: true, opacity: 0.28, depthWrite: false }), vien: 0x000000 }
      : { m: new THREE.MeshStandardMaterial({ color: moi ? 0x3b4049 : 0x25292f, roughness: 0.9 }), vien: vien ?? 0x000000 };
    case 'mica': case 'ray': return { m: new THREE.MeshPhysicalMaterial({ color: moi ? 0xbfe6fa : 0xcfe9f7, transparent: true, opacity: moi ? 0.32 : 0.15, depthWrite: false, side: THREE.DoubleSide }), vien: vien ?? 0x3d7fa6 };
    case 'hat': return { m: new THREE.MeshPhysicalMaterial({ color: 0x8fd0f5, transparent: true, opacity: moi ? 0.4 : 0.28, depthWrite: false, side: THREE.DoubleSide }), vien: vien ?? 0x1c7fb8 };
    case 'nhung': return { m: new THREE.MeshStandardMaterial({ color: moi ? 0x2a1830 : 0x141016, roughness: 1 }), vien: vien };
    case 'ipad': return { m: new THREE.MeshStandardMaterial({ color: 0xaeb4bc, roughness: 0.35, metalness: 0.6 }), vien: vien ?? 0x55606c };
    case 'dt': return { m: new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.4, metalness: 0.5 }), vien: vien ?? 0x2b2f36 };
    default: return { m: new THREE.MeshStandardMaterial({ color: 0x444444 }), vien };
  }
}

function themChiTiet(nhom, ten, moi, lech, xuyen = false) {
  const ct = CT[ten], g = new THREE.Group(); g.position.set(...lech);
  const { m, vien } = vatLieu(ct.vl, moi, xuyen);
  const hop = (x0, x1, y0, y1, z0, z1) => {
    const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    const me = new THREE.Mesh(geo, m); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(me);
    if (vien != null) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: vien })); l.position.copy(me.position); g.add(l); }
  };
  if (ct.khoi) for (const k of ct.khoi) hop(...k);
  if (ct.tru) for (const [x, z] of ct.tru) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 4, 20), new THREE.MeshStandardMaterial({ color: moi ? 0x6a4a35 : 0x3a3a3a }));
    c.position.set(x, -102, z); g.add(c);
  }
  if (ten === 'ray') {
    const geo = new THREE.BoxGeometry(M, 10, 250);
    for (const x of [M + 1, W - M - 1]) for (const d of [-6.25, 6.25]) {
      const r = new THREE.Mesh(geo, m); r.rotation.x = Math.PI / 4; r.position.set(x, 90 + d * Math.SQRT1_2, 92 + d * Math.SQRT1_2); g.add(r);
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: vien })); l.rotation.copy(r.rotation); l.position.copy(r.position); g.add(l);
    }
  }
  if (ten === 'hat') {
    const geo = new THREE.PlaneGeometry(254, 252), p = new THREE.Mesh(geo, m);
    p.rotation.x = -Math.PI / 4; p.position.set(W / 2, 90, 92); g.add(p);
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: vien })); l.rotation.copy(p.rotation); l.position.copy(p.position); g.add(l);
  }
  if (ten === 'dt') {
    const o = new THREE.Mesh(new THREE.CircleGeometry(4, 20), new THREE.MeshBasicMaterial({ color: CAM }));
    o.position.set(196, -32, DT.z1 + 0.3); g.add(o);
  }
  if (ten === 'tim') {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TIM, transparent: true, depthWrite: false }));
    sp.position.set(W / 2, 92, 30); sp.scale.set(80, 80, 1); g.add(sp);
  }
  nhom.add(g);
  // mũi tên từ vị trí tách về vị trí lắp
  const dai = Math.hypot(...lech);
  if (moi && dai > 1) {
    const tamCt = tamChiTiet(ten);
    const goc = new THREE.Vector3(...tamCt).add(new THREE.Vector3(...lech).multiplyScalar(0.92));
    const huong = new THREE.Vector3(...lech).negate().normalize();
    nhom.add(new THREE.ArrowHelper(huong, goc, dai * 0.75, 0xe8730c, 12, 8));
  }
}
function tamChiTiet(ten) {
  const ct = CT[ten];
  if (ten === 'ray' || ten === 'hat') return [W / 2, 90, 92];
  if (ct.tru) return [W / 2, -102, D / 2];
  const k = ct.khoi; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
  for (const q of k) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], q[2 * i]); b[i] = Math.max(b[i], q[2 * i + 1]); }
  if (ten === 'benHop') return [W, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

// ---------------------------------------------------------------- vẽ trang
const MOT = Number(new URLSearchParams(location.search).get('buoc')) || 0;   // ?buoc=N: chỉ vẽ một bước, khổ 1600 × 900
const K = 2.65;
const Wp = 310, Hp = 320, DPR = MOT ? 2 * K : 2;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(DPR); renderer.setSize(Wp, Hp); renderer.setClearColor(0xffffff);

function veBuoc(b, i, khung) {
  const svg = khung.querySelector('svg');
  if (b.cat) { veSoDoCat(svg); return; }
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.7));
  const den = new THREE.DirectionalLight(0xffffff, 1.5); den.position.set(400, 700, 500); scene.add(den);
  const nhom = new THREE.Group(); scene.add(nhom);
  for (const ten of b.co) themChiTiet(nhom, ten, false, [0, 0, 0], b.xuyen);
  for (const [ten, lech] of b.moi) themChiTiet(nhom, ten, true, lech);
  const laDe = b.tam === 'de';
  const tam = new THREE.Vector3(...(b.tamXem || (laDe ? [W / 2 + 15, -45, 100] : [W / 2 + 10, 50, 100])));
  const kich = b.kich || (laDe ? 205 : 210), tl = Wp / Hp;
  const cam = new THREE.OrthographicCamera(-kich * tl, kich * tl, kich, -kich, 1, 5000);
  cam.position.copy(tam).add(new THREE.Vector3(0.85, 0.62, 1.3).normalize().multiplyScalar(1500));
  cam.lookAt(tam); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  renderer.render(scene, cam);
  const cv = khung.querySelector('canvas'); cv.width = Wp * DPR; cv.height = Hp * DPR;
  cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
  // nhãn
  for (const [p, dx, dy, ten] of b.nhan || []) {
    const v = new THREE.Vector3(...p).project(cam), x = (v.x + 1) / 2 * Wp, y = (1 - v.y) / 2 * Hp;
    const tx = Math.max(8, Math.min(Wp - 8, x + dx)), ty = Math.max(16, Math.min(Hp - 18, y + dy));
    el(svg, 'line', { x1: x, y1: y, x2: tx, y2: ty, stroke: MUC, 'stroke-width': 0.8 });
    el(svg, 'circle', { cx: x, cy: y, r: 2.2, fill: MUC });
    const rong = ten.length * 6.1, trai = dx < 0;
    const canh = trai ? 'end' : 'start';
    const xc = trai ? Math.max(tx - 3, 4 + rong) : Math.min(tx + 3, Wp - 4 - rong);
    el(svg, 'text', { x: xc, y: ty + (dy < 0 ? -4 : 12), 'font-size': 11.2, fill: MUC, 'text-anchor': canh,
      'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 }, ten);
  }
}

const luoi = document.getElementById('luoi');
const keoHtml = b => b.keo.map(x => x === '502' ? '<span class="k502">keo 502</span>' : '<span class="kac">keo acrylic</span>').join('');
document.fonts.ready.then(() => {
  if (MOT) {
    const i = MOT - 1, b = BUOC[i];
    document.body.classList.add('mot');
    document.title = `Bước ${MOT}: ${b.ten}`;
    const k = document.createElement('div'); k.id = 'mot';
    k.innerHTML = `<div class="hinh"><canvas></canvas><svg width="${Wp}" height="${Hp}"></svg></div>
      <div class="cot">
        <div class="buocSo">Bước ${MOT} / ${BUOC.length}</div>
        <div class="dau"><div class="so">${MOT}</div><div class="ten">${b.ten}</div></div>
        <div class="keo">${keoHtml(b) || '<span class="kbk">không dùng keo</span>'}</div>
        <ul class="mo">${b.mo.map(x => `<li>${x}</li>`).join('')}</ul>
        <div class="chan">HoloClass · Lắp ráp hộp hologram · fomex đen 5 mm + mica trong 2 mm · nhóm APEX</div>
      </div>`;
    document.body.appendChild(k);
    veBuoc(b, i, k);
    window.__xong = true;
    return;
  }
  BUOC.forEach((b, i) => {
    const k = document.createElement('div'); k.className = 'buoc';
    const keo = b.keo.map(x => x === '502' ? '<span class="k502">keo 502</span>' : '<span class="kac">keo acrylic</span>').join('');
    k.innerHTML = `<div class="dau"><div class="so">${i + 1}</div><div class="ten">${b.ten}</div></div>
      <div class="keo">${keo}</div>
      <div class="hinh"><canvas></canvas><svg width="${Wp}" height="${Hp}"></svg></div>
      <ul class="mo">${b.mo.map(x => `<li>${x}</li>`).join('')}</ul>`;
    luoi.appendChild(k);
    veBuoc(b, i, k);
  });
  window.__xong = true;
});
