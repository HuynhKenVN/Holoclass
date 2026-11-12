import * as THREE from 'three';
import { taoDanhSachVatThe, latNhan } from './vat-the.js';
import { batDauCuChi } from './cu-chi.js';

const $ = (id) => document.getElementById(id);
const kep = (x, a, b) => Math.min(b, Math.max(a, x));
const muot = (x) => x * x * (3 - 2 * x);

// ---------- Renderer & cảnh ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('man-hinh'), antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 1);
renderer.setScissorTest(true);

const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xffffff, 0.55));
const denTren = new THREE.DirectionalLight(0xffffff, 0.6);
denTren.position.set(0, 5, 0);
scene.add(denTren);

// Một camera dùng chung, đặt lại vị trí cho từng góc nhìn.
// Đèn gắn theo camera nên góc nào cũng được chiếu sáng như nhau.
const KHOANG_CACH = 8.6;
const ZOOM_MIN = 0.4;
const ZOOM_MAX = 3;
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
const denDau = new THREE.DirectionalLight(0xffffff, 1.3);
denDau.position.set(0.6, 1, 0);
camera.add(denDau);
scene.add(camera);

// guong: dùng để lật gương ảnh (tấm nhựa phản chiếu sẽ lật lại một lần nữa)
const guong = new THREE.Group();
scene.add(guong);
const giaDo = new THREE.Group(); // nhận góc xoay từ người dùng
guong.add(giaDo);

// Bụi sáng trôi quanh vật thể cho cảm giác hologram
{
  const SO = 260;
  const p = new Float32Array(SO * 3);
  for (let i = 0; i < SO; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(2.4 + Math.random() * 1.2);
    p.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const bui = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0x66ccff, size: 0.03, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  bui.name = 'bui';
  guong.add(bui);
}

const dsVat = taoDanhSachVatThe();
for (const v of dsVat) {
  v.co = 0; // tỉ lệ hiện (0 = ẩn, 1 = hiện đủ) dùng cho hiệu ứng chuyển
  v.tach = 0; // mức tách hiện tại (đã làm mượt)
  v.group.visible = false;
  giaDo.add(v.group);
}

// ---------- Trạng thái ----------
const S = {
  chiSo: 0,
  rotX: 0.15,
  rotY: 0,
  curX: 0.15,
  curY: 0,
  tach: 0, // mức tách mục tiêu (0..1)
  zoom: 1,
  curZoom: 1,
  cheDo4: true,
  latGuong: true,
  kichThuoc: 0.36, // cỡ mỗi ô so với cạnh ngắn màn hình
  khe: 0.12, // khoảng từ tâm tới mép trong của ô
  lanCuoiTuongTac: -1e9,
};

// Bốn góc nhìn cho kim tự tháp 4 mặt. Ô dưới = mặt trước, ô phải = mặt phải...
// roll xoay ảnh để "phía trên" của vật hướng ra mép màn hình.
const CAO = 0.35;
const GOC = [
  { vung: 'duoi', huong: new THREE.Vector3(0, CAO, 1).normalize(), roll: Math.PI, latGuong: [-1, 1, 1] },
  { vung: 'phai', huong: new THREE.Vector3(1, CAO, 0).normalize(), roll: Math.PI / 2, latGuong: [1, 1, -1] },
  { vung: 'tren', huong: new THREE.Vector3(0, CAO, -1).normalize(), roll: 0, latGuong: [-1, 1, 1] },
  { vung: 'trai', huong: new THREE.Vector3(-1, CAO, 0).normalize(), roll: -Math.PI / 2, latGuong: [1, 1, -1] },
];
const GOC_DON = { huong: new THREE.Vector3(0, CAO, 1).normalize(), roll: 0, latGuong: null };

// ---------- Giao diện ----------
const chams = dsVat.map(() => {
  const s = document.createElement('span');
  $('cham').appendChild(s);
  return s;
});

function capNhatThongTin() {
  const v = dsVat[S.chiSo];
  $('ten-vat').textContent = v.ten;
  $('mo-ta').textContent = v.moTa;
  chams.forEach((c, i) => c.classList.toggle('dang', i === S.chiSo));
  $('che-do').textContent = S.cheDo4 ? '4 góc nhìn' : '1 góc nhìn';
}

let hetThongBao = 0;
function thongBao(chu) {
  const el = $('thong-bao');
  el.textContent = chu;
  el.classList.add('hien');
  clearTimeout(hetThongBao);
  hetThongBao = setTimeout(() => el.classList.remove('hien'), 1200);
}

function doiVat(buoc) {
  S.chiSo = (S.chiSo + buoc + dsVat.length) % dsVat.length;
  S.tach = 0;
  S.zoom = 1;
  capNhatThongTin();
  thongBao(`${buoc > 0 ? '▶' : '◀'} ${dsVat[S.chiSo].ten}`);
}

function tuongTac() {
  S.lanCuoiTuongTac = performance.now();
}

// ---------- Bàn phím (dự phòng khi camera lỗi) ----------
const dangGiu = new Set();
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyW') S.tach = kep(S.tach + 0.15, 0, 1);
  if (e.code === 'KeyS') S.tach = kep(S.tach - 0.15, 0, 1);
  if (e.code === 'KeyZ') S.zoom = kep(S.zoom * 1.1, ZOOM_MIN, ZOOM_MAX);
  if (e.code === 'KeyX') S.zoom = kep(S.zoom / 1.1, ZOOM_MIN, ZOOM_MAX);
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat && !e.code.startsWith('Arrow')) return;
  dangGiu.add(e.code);
  tuongTac();
  // Phím riêng của từng vật thể (vd: 1–4 bóc lớp tim, Space dừng máy phát)
  const loiNhan = dsVat[S.chiSo].phim?.(e.code);
  if (loiNhan) thongBao(loiNhan);
  switch (e.code) {
    case 'KeyA': doiVat(-1); break;
    case 'KeyD': doiVat(1); break;
    case 'KeyR': S.tach = 0; S.zoom = 1; S.rotX = 0.15; S.rotY = 0; thongBao('Đặt lại'); break;
    case 'KeyV': S.cheDo4 = !S.cheDo4; capNhatThongTin(); thongBao(S.cheDo4 ? '4 góc nhìn (kim tự tháp)' : '1 góc nhìn'); break;
    case 'KeyM': S.latGuong = !S.latGuong; thongBao(S.latGuong ? 'Lật gương: bật' : 'Lật gương: tắt'); break;
    case 'KeyH': $('hud').classList.toggle('an'); break;
    case 'KeyF':
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
      break;
    case 'Equal': case 'NumpadAdd': S.kichThuoc = kep(S.kichThuoc + 0.01, 0.15, 0.5 - S.khe); break;
    case 'Minus': case 'NumpadSubtract': S.kichThuoc = kep(S.kichThuoc - 0.01, 0.15, 0.5 - S.khe); break;
    case 'BracketRight': S.khe = kep(S.khe + 0.01, 0, 0.5 - S.kichThuoc); break;
    case 'BracketLeft': S.khe = kep(S.khe - 0.01, 0, 0.5 - S.kichThuoc); break;
  }
});
window.addEventListener('keyup', (e) => dangGiu.delete(e.code));
window.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    tuongTac();
    S.zoom = kep(S.zoom * Math.exp(-e.deltaY * 0.0015), ZOOM_MIN, ZOOM_MAX);
  },
  { passive: false }
);
window.addEventListener('blur', () => dangGiu.clear());

function xuLyPhimGiu(dt) {
  if (dangGiu.size) tuongTac();
  if (dangGiu.has('ArrowLeft')) S.rotY -= 1.8 * dt;
  if (dangGiu.has('ArrowRight')) S.rotY += 1.8 * dt;
  if (dangGiu.has('ArrowUp')) S.rotX = kep(S.rotX - 1.4 * dt, -1.3, 1.3);
  if (dangGiu.has('ArrowDown')) S.rotX = kep(S.rotX + 1.4 * dt, -1.3, 1.3);
}

// ---------- Camera & cử chỉ ----------
let soTayTruoc = 0;
const xuLyCuChi = {
  xoay(dx, dy) {
    S.rotY += dx * 7;
    S.rotX = kep(S.rotX + dy * 5, -1.3, 1.3);
  },
  vuot(huong) {
    doiVat(huong === 'trai' ? 1 : -1);
  },
  doiTach(delta) {
    S.tach = kep(S.tach + delta, 0, 1);
  },
  thuPhong(heSo) {
    S.zoom = kep(S.zoom * heSo, ZOOM_MIN, ZOOM_MAX);
  },
  coLop() {
    return !!dsVat[S.chiSo].chonLop;
  },
  chonLop(so) {
    const loiNhan = dsVat[S.chiSo].chonLop?.(so);
    if (loiNhan) thongBao(loiNhan);
  },
  thuLai() {
    if (S.tach > 0.02) thongBao('Thu lại');
    S.tach = 0;
  },
  nhan(chu, soTay) {
    $('nhan-cu-chi').textContent = chu;
    if (soTay > 0) tuongTac();
    soTayTruoc = soTay;
  },
};

async function batCamera() {
  $('nut-camera').hidden = true;
  try {
    await batDauCuChi({
      video: $('video'),
      lopTay: $('lop-tay'),
      xuLy: xuLyCuChi,
      baoTrangThai: (chu) => ($('tt-camera').textContent = chu),
    });
  } catch (err) {
    console.error(err);
    $('tt-camera').textContent = 'Không bật được camera: ' + (err.message || err.name) + '. Vẫn dùng được phím tắt.';
    $('nut-camera').hidden = false;
  }
}
$('nut-camera').addEventListener('click', batCamera);

// ---------- Vẽ ----------
function veMotGoc(x, y, w, h, goc) {
  renderer.setViewport(x, y, w, h);
  renderer.setScissor(x, y, w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  camera.position.copy(goc.huong).multiplyScalar(KHOANG_CACH);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  camera.rotateZ(goc.roll);
  const lat = S.latGuong && !!goc.latGuong;
  if (lat) guong.scale.set(...goc.latGuong);
  else guong.scale.set(1, 1, 1);
  latNhan(lat);
  renderer.render(scene, camera);
}

function ve() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  renderer.setViewport(0, 0, W, H);
  renderer.setScissor(0, 0, W, H);
  renderer.clear();

  if (!S.cheDo4) {
    veMotGoc(0, 0, W, H, GOC_DON);
    return;
  }
  const s = Math.min(W, H);
  const v = s * S.kichThuoc;
  const g = s * S.khe;
  const cx = W / 2;
  const cy = H / 2;
  // toạ độ góc trên-trái của mỗi ô (tính từ trên xuống)
  const vung = {
    tren: [cx - v / 2, cy - g - v],
    duoi: [cx - v / 2, cy + g],
    trai: [cx - g - v, cy - v / 2],
    phai: [cx + g, cy - v / 2],
  };
  for (const goc of GOC) {
    const [x, y] = vung[goc.vung];
    veMotGoc(x, H - y - v, v, v, goc); // WebGL tính y từ dưới lên
  }
}

function doiCo() {
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', doiCo);
doiCo();

// ---------- Vòng lặp ----------
const dongHo = new THREE.Clock();
const bui = guong.getObjectByName('bui');

let chuThichCu = null;

function viTri(x, t) {
  return typeof x === 'function' ? x(t) : x;
}

function vongLap() {
  requestAnimationFrame(vongLap);
  const dt = Math.min(dongHo.getDelta(), 0.05);
  const t = dongHo.elapsedTime;

  xuLyPhimGiu(dt);

  // Không ai tương tác 3 giây → tự xoay chậm
  if (performance.now() - S.lanCuoiTuongTac > 3000) S.rotY += dt * 0.35;

  const k = 1 - Math.exp(-dt * 10);
  S.curX += (S.rotX - S.curX) * k;
  S.curY += (S.rotY - S.curY) * k;
  giaDo.rotation.set(S.curX, S.curY, 0);
  S.curZoom += (S.zoom - S.curZoom) * k;
  giaDo.scale.setScalar(S.curZoom);
  bui.rotation.y = t * 0.03;

  dsVat.forEach((v, i) => {
    const laVatHienTai = i === S.chiSo;
    v.co += ((laVatHienTai ? 1 : 0) - v.co) * (1 - Math.exp(-dt * 9));
    v.tach += ((laVatHienTai ? S.tach : 0) - v.tach) * (1 - Math.exp(-dt * 6));
    v.group.visible = v.co > 0.01;
    if (!v.group.visible) return;
    v.group.userData.coGoc ??= v.group.scale.x;
    v.group.scale.setScalar(v.group.userData.coGoc * muot(kep(v.co, 0, 1)));
    const e = muot(kep(v.tach, 0, 1));
    for (const p of v.parts) p.obj.position.lerpVectors(viTri(p.home, t), viTri(p.away, t), e);
    v.capNhat?.(t, e);
  });

  const vatHienTai = dsVat[S.chiSo];
  $('thanh-tach').style.width = `${Math.round(vatHienTai.tach * 100)}%`;
  const chu = vatHienTai.chuThich?.(muot(kep(vatHienTai.tach, 0, 1))) ?? '';
  if (chu !== chuThichCu) {
    chuThichCu = chu;
    $('chu-thich').textContent = chu;
  }
  ve();
}

capNhatThongTin();
vongLap();
batCamera();
