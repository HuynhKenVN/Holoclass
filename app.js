import * as THREE from 'three';
import { taoDanhSachVatThe, latNhan } from './vat-the.js';
import { batDauCuChi } from './cu-chi.js';
import { moCongNhan } from './ket-noi.js';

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
  latMotGoc: false, // lật gương trái–phải (bật khi ảnh trong tấm hắt bị ngược)
  xoay180: false, // xoay ảnh 180° (khi iPad úp ngược chiều)
  lanCuoiTuongTac: -1e9,
};

// Góc nhìn duy nhất (hộp Pepper's Ghost một mặt), nhìn hơi từ trên xuống
const CAO = 0.35;
const HUONG_NHIN = new THREE.Vector3(0, CAO, 1).normalize();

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
  guiTrangThai();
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

// Ẩn / hiện toàn bộ chữ và khung, chỉ còn nền đen + vật thể (nút giữa mép trên hoặc phím H)
function anGiaoDien() {
  const an = $('hud').classList.toggle('an');
  document.body.classList.toggle('an-het', an);
  $('nut-an').textContent = an ? '' : 'Ẩn giao diện';
  $('nut-an').title = an ? 'Chạm để hiện lại giao diện' : 'Ẩn hết giao diện (phím H)';
}
$('nut-an').addEventListener('click', (e) => {
  e.stopPropagation();
  anGiaoDien();
});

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
    case 'KeyN': S.xoay180 = !S.xoay180; thongBao(S.xoay180 ? 'Xoay 180°: bật' : 'Xoay 180°: tắt'); break;
    case 'KeyM': S.latMotGoc = !S.latMotGoc; thongBao(S.latMotGoc ? 'Lật gương: bật' : 'Lật gương: tắt'); break;
    case 'KeyH': anGiaoDien(); break;
    case 'KeyF':
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
      break;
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

let camMay = null; // camera của chính máy này
async function batCamera() {
  $('nut-camera').hidden = true;
  try {
    camMay = await batDauCuChi({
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

// ---------- Nhận lệnh từ điện thoại (camera điện thoại) ----------
const HAM_DUOC_GOI = ['xoay', 'vuot', 'doiTach', 'thuPhong', 'thuLai', 'chonLop', 'nhan'];
let congNhan = null;

function guiTrangThai(chiMay) {
  const v = dsVat[S.chiSo];
  congNhan?.gui({ t: 'tt', ten: v.ten, coLop: !!v.chonLop }, chiMay);
}

function nhanLenh(m) {
  if (!m || typeof m !== 'object') return;
  if (HAM_DUOC_GOI.includes(m.f) && Array.isArray(m.a)) {
    xuLyCuChi[m.f](...m.a);
  } else if (typeof m.phim === 'string' && /^[A-Za-z]+$/.test(m.phim)) {
    // Nút trên điện thoại = bấm phím tương ứng trên máy này
    window.dispatchEvent(new KeyboardEvent('keydown', { code: m.phim }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: m.phim }));
  }
}

async function batNhanDienThoai() {
  camMay?.dung();
  camMay = null;
  $('khung-camera').classList.add('dt');
  $('nut-dt').hidden = true;
  $('nut-camera').hidden = true;
  $('tt-camera').textContent = 'Đang mở kết nối…';
  $('nhan-cu-chi').textContent = 'Chờ điện thoại';
  giuManHinh();
  try {
    congNhan = await moCongNhan({
      khiCoLenh: nhanLenh,
      khiCoMayMoi: (conn) => guiTrangThai(conn),
      khiDoiTrangThai(tt, ma, chiTiet) {
        $('ma-ghep').textContent = ma;
        const chu = {
          'dang-mo': 'Đang mở kết nối…',
          cho: 'Mở trang dieu-khien.html trên điện thoại, nhập mã này',
          noi: 'Đã nối với điện thoại',
          loi: chiTiet,
        }[tt];
        $('tt-camera').textContent = chu;
        if (tt === 'noi') thongBao('Điện thoại đã kết nối');
        if (tt === 'cho') $('nhan-cu-chi').textContent = 'Chờ điện thoại';
      },
    });
  } catch (e) {
    console.error(e);
    $('tt-camera').textContent = e.message + '. Vẫn dùng được phím tắt.';
  }
}
$('nut-dt').addEventListener('click', batNhanDienThoai);

// Giữ màn hình iPad luôn sáng
let khoaManHinh = null;
async function giuManHinh() {
  try {
    if ('wakeLock' in navigator && !khoaManHinh) {
      khoaManHinh = await navigator.wakeLock.request('screen');
      khoaManHinh.addEventListener('release', () => (khoaManHinh = null));
    }
  } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && congNhan) giuManHinh();
});

// Chạm hai lần vào màn hình = toàn màn hình (iPad không có bàn phím để bấm F)
$('man-hinh').addEventListener('dblclick', () => {
  const el = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
});

// ---------- Vẽ ----------
function ve() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  renderer.setViewport(0, 0, W, H);
  renderer.setScissor(0, 0, W, H);
  renderer.clear();
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  camera.position.copy(HUONG_NHIN).multiplyScalar(KHOANG_CACH);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  if (S.xoay180) camera.rotateZ(Math.PI);
  // Tấm hắt phản chiếu làm ảnh bị ngược trái–phải → M lật lại
  guong.scale.set(S.latMotGoc ? -1 : 1, 1, 1);
  latNhan(S.latMotGoc, S.xoay180);
  renderer.render(scene, camera);
}

function doiCo() {
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', doiCo);
doiCo();

// ---------- Vòng lặp ----------
const dongHo = new THREE.Clock();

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

// index.html?bai=N → mở thẳng bài thứ N (dùng cho link từ trang thành viên)
const baiDau = Number(new URLSearchParams(location.search).get('bai'));
if (baiDau >= 1 && baiDau <= dsVat.length) S.chiSo = baiDau - 1;
capNhatThongTin();
vongLap();
// index.html?dt → dùng camera điện thoại ngay, không bật camera của máy này
if (new URLSearchParams(location.search).has('dt')) batNhanDienThoai();
else batCamera();
