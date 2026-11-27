// Trang điện thoại: dùng camera của điện thoại nhận cử chỉ, gửi lệnh sang iPad.
import { batDauCuChi } from './cu-chi.js';
import { ketNoiToi } from './ket-noi.js';

const $ = (id) => document.getElementById(id);
const LUU_MA = 'holoclass-ma-dieu-khien';

let ketNoi = null;
let camDangBat = null;
let loaiCam = 'environment'; // camera sau
let coLopIpad = false; // iPad báo vật thể hiện tại có lớp bật/tắt được không
let nhanCu = '';

// ---------- Kết nối ----------
function datTrangThai(lop, chu) {
  $('den').className = lop;
  $('chu-tt').textContent = chu;
}

async function noi() {
  const ma = $('ma').value.replace(/\D/g, '');
  if (ma.length !== 4) {
    datTrangThai('', 'Mã gồm 4 chữ số');
    return;
  }
  try { localStorage.setItem(LUU_MA, ma); } catch {}
  ketNoi?.dong();
  datTrangThai('dang', 'Đang tải thư viện kết nối…');
  try {
    ketNoi = await ketNoiToi(ma, {
      khiCoLenh(m) {
        if (m.t === 'tt') {
          coLopIpad = !!m.coLop;
          $('ten-vat').textContent = m.ten || '—';
        }
      },
      khiDoiTrangThai(tt, chiTiet) {
        if (tt === 'noi') datTrangThai('noi', `Đã nối với iPad ${ma}`);
        else if (tt === 'dang-noi') datTrangThai('dang', `Đang nối tới iPad ${ma}…`);
        else datTrangThai('dang', chiTiet || 'Mất kết nối, đang thử lại…');
      },
    });
  } catch (e) {
    datTrangThai('', e.message);
  }
  giuManHinh();
  if (!camDangBat) batCamera();
}

const gui = (obj) => ketNoi?.gui(obj);

// ---------- Cử chỉ: chạy trên điện thoại, chuyển từng lời gọi sang iPad ----------
const xuLy = {
  xoay: (dx, dy) => gui({ f: 'xoay', a: [dx, dy] }),
  vuot: (huong) => gui({ f: 'vuot', a: [huong] }),
  doiTach: (d) => gui({ f: 'doiTach', a: [d] }),
  thuPhong: (k) => gui({ f: 'thuPhong', a: [k] }),
  thuLai: () => gui({ f: 'thuLai', a: [] }),
  chonLop: (so) => gui({ f: 'chonLop', a: [so] }),
  coLop: () => coLopIpad,
  nhan(chu, soTay) {
    if (chu === nhanCu) return;
    nhanCu = chu;
    $('nhan-cu-chi').textContent = chu;
    gui({ f: 'nhan', a: [chu, soTay] });
  },
};

async function batCamera() {
  camDangBat?.dung();
  camDangBat = null;
  $('nut-camera').hidden = true;
  $('nut-doi-cam').hidden = true;
  try {
    camDangBat = await batDauCuChi({
      video: $('video'),
      lopTay: $('lop-tay'),
      xuLy,
      camera: loaiCam,
      rong: 960,
      cao: 720,
      baoTrangThai: (chu) => ($('tt-camera').textContent = chu),
    });
    $('nut-doi-cam').textContent = loaiCam === 'environment' ? 'Đổi sang camera trước' : 'Đổi sang camera sau';
    $('nut-doi-cam').hidden = false;
  } catch (e) {
    console.error(e);
    $('tt-camera').textContent = 'Không bật được camera: ' + (e.message || e.name) + '. Vẫn dùng được các nút bên dưới.';
    $('nut-camera').hidden = false;
  }
}

// Giữ màn hình điện thoại luôn sáng khi đang điều khiển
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
  if (document.visibilityState === 'visible' && ketNoi) giuManHinh();
});

// ---------- Nút ----------
$('nut-noi').addEventListener('click', noi);
$('ma').addEventListener('keydown', (e) => e.key === 'Enter' && noi());
$('nut-camera').addEventListener('click', batCamera);
$('nut-doi-cam').addEventListener('click', () => {
  loaiCam = loaiCam === 'environment' ? 'user' : 'environment';
  batCamera();
});
for (const b of document.querySelectorAll('[data-phim]')) {
  b.addEventListener('click', () => gui({ phim: b.dataset.phim }));
}

// Mở sẵn mã lần trước, hoặc mã trong đường link (?ma=1234)
const maLink = new URLSearchParams(location.search).get('ma');
let maCu = null;
try { maCu = localStorage.getItem(LUU_MA); } catch {}
$('ma').value = maLink || maCu || '';
if (maLink) noi();
