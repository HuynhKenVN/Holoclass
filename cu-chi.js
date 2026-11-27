// Nhận cử chỉ tay từ camera bằng MediaPipe Hand Landmarker.
// Mỗi bàn tay cho 21 điểm khớp (toạ độ 0..1 theo khung hình).
import { FilesetResolver, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

// Các đoạn nối giữa khớp để vẽ khung xương bàn tay
const NOI = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

// Ngưỡng (chỉnh ở đây nếu nhận nhạy quá / chậm quá)
export const NGUONG = {
  chumVao: 0.3, // khoảng cách ngón cái–trỏ / cỡ tay nhỏ hơn số này = bắt đầu chụm
  chumRa: 0.45, // lớn hơn số này = thả chụm
  nam: 1.15, // trung bình đầu ngón–cổ tay / cỡ tay nhỏ hơn = nắm tay
  mo: 1.6, // lớn hơn = bàn tay mở
  vuotQuangDuong: 0.2, // vẫy được 20% bề ngang khung hình
  vuotThoiGian: 350, // trong 350 ms
  vuotNghi: 900, // nghỉ 900 ms giữa hai lần vẫy
  namGiu: 450, // nắm tay giữ 450 ms thì thu lại
  tachTheoKhoangCach: 2.5, // hai tay mở: kéo xa thêm 40% khung = tách hết
  chumHaiTay: 0.38, // hai tay đều chụm (lỏng hơn 1 tay) = chế độ zoom
  ngonDuoi: 1.1, // đầu ngón xa cổ tay hơn khớp giữa ngón 1.1 lần = ngón đang duỗi
  ngonCaiGap: 0.7, // đầu ngón cái gần gốc ngón giữa (so với cỡ tay) = ngón cái đang gập
  demGiu: 700, // giơ số ngón giữ yên 700 ms thì bật/tắt lớp
  demRung: 0.06, // tay xê dịch quá 6% khung thì đếm lại
};

const kc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lat = (q) => ({ x: 1 - q.x, y: q.y }); // lật ngang để giống soi gương

function dacDiem(p) {
  const co = kc(p[0], p[9]) || 1e-3;
  const tb = [8, 12, 16, 20].reduce((s, i) => s + kc(p[i], p[0]) / co, 0) / 4;
  const tam = [0, 5, 9, 13, 17].reduce((s, i) => ({ x: s.x + p[i].x / 5, y: s.y + p[i].y / 5 }), { x: 0, y: 0 });
  // Đếm ngón duỗi (trỏ, giữa, áp út, út): so đầu ngón với khớp giữa ngón
  const soNgon = [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([dau, khop]) => kc(p[dau], p[0]) > kc(p[khop], p[0]) * NGUONG.ngonDuoi).length;
  return {
    tiLeChum: kc(p[4], p[8]) / co,
    soNgon,
    ngonCaiGap: kc(p[4], p[9]) / co < NGUONG.ngonCaiGap,
    nam: tb < NGUONG.nam && soNgon === 0,
    mo: tb > NGUONG.mo,
    tam: lat(tam),
    diemChum: lat({ x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2 }),
  };
}

export function xuLyKetQua(tay, now, st, xl) {
  if (tay.length >= 2) {
    const a = dacDiem(tay[0]);
    const b = dacDiem(tay[1]);
    const haiChum = a.tiLeChum < NGUONG.chumHaiTay && b.tiLeChum < NGUONG.chumHaiTay && !a.nam && !b.nam;
    if (haiChum) {
      // Hai tay cùng chụm: kéo xa = phóng to, chụm lại = thu nhỏ
      const d = kc(a.diemChum, b.diemChum);
      if (st.kcZoom) xl.thuPhong(d / st.kcZoom);
      st.kcZoom = d;
      st.kcTach = null;
      xl.nhan('Hai tay chụm · zoom', 2);
    } else {
      // Hai tay mở: kéo xa = tách, chụm lại = thu (tính theo độ dịch chuyển, không bị giật)
      const d = kc(a.tam, b.tam);
      if (st.kcTach != null) xl.doiTach((d - st.kcTach) * NGUONG.tachTheoKhoangCach);
      st.kcTach = d;
      st.kcZoom = null;
      xl.nhan('Hai tay mở · tách / thu', 2);
    }
    st.nhaHaiTay = now;
    st.diemChumTruoc = null;
    st.dangChum = false;
    st.lichSu = [];
    st.namTu = null;
    return;
  }
  st.kcZoom = null;
  st.kcTach = null;

  if (tay.length === 0) {
    st.diemChumTruoc = null;
    st.dangChum = false;
    st.lichSu = [];
    st.namTu = null;
    st.dem = null;
    xl.nhan('Chưa thấy tay', 0);
    return;
  }

  const f = dacDiem(tay[0]);

  // Chụm ngón cái + trỏ (có độ trễ để không chập chờn)
  if (st.dangChum) {
    if (f.tiLeChum > NGUONG.chumRa || f.nam) st.dangChum = false;
  } else if (f.tiLeChum < NGUONG.chumVao && !f.nam) {
    st.dangChum = true;
  }

  if (st.dangChum) {
    if (st.diemChumTruoc) xl.xoay(f.diemChum.x - st.diemChumTruoc.x, f.diemChum.y - st.diemChumTruoc.y);
    st.diemChumTruoc = f.diemChum;
    st.lichSu = [];
    st.namTu = null;
    xl.nhan('Chụm tay · đang xoay', 1);
    return;
  }
  st.diemChumTruoc = null;

  // Nắm tay giữ một lúc = thu lại
  if (f.nam) {
    st.lichSu = [];
    if (st.namTu == null) {
      st.namTu = now;
      st.daThu = false;
    }
    if (!st.daThu && now - st.namTu > NGUONG.namGiu) {
      st.daThu = true;
      xl.thuLai();
    }
    xl.nhan('Nắm tay · thu lại', 1);
    return;
  }
  st.namTu = null;

  // Giơ 1–4 ngón (gập ngón cái) và giữ yên = bật/tắt lớp số đó (chỉ với vật thể có lớp)
  if (xl.coLop?.() && f.ngonCaiGap && f.soNgon >= 1) {
    st.lichSu = [];
    const d = st.dem;
    if (!d || d.so !== f.soNgon || kc(d.tam, f.tam) > NGUONG.demRung) {
      st.dem = { so: f.soNgon, tu: now, tam: f.tam, daBat: d && d.so === f.soNgon ? d.daBat : false };
    }
    const tienDo = Math.min(1, (now - st.dem.tu) / NGUONG.demGiu);
    if (tienDo >= 1 && !st.dem.daBat) {
      st.dem.daBat = true;
      xl.chonLop(st.dem.so);
    }
    const thanh = '■'.repeat(Math.round(tienDo * 5)) + '□'.repeat(5 - Math.round(tienDo * 5));
    xl.nhan(st.dem.daBat ? `${st.dem.so} ngón · đã đổi lớp ${st.dem.so} (hạ tay để làm tiếp)` : `${st.dem.so} ngón · giữ yên ${thanh}`, 1);
    return;
  }
  st.dem = null;

  // Bàn tay mở vẫy nhanh sang trái/phải = đổi vật thể
  if (f.mo && now - st.nhaHaiTay > 700) {
    st.lichSu.push({ t: now, x: f.tam.x });
    while (st.lichSu.length && now - st.lichSu[0].t > NGUONG.vuotThoiGian) st.lichSu.shift();
    const dx = st.lichSu[st.lichSu.length - 1].x - st.lichSu[0].x;
    if (Math.abs(dx) > NGUONG.vuotQuangDuong && now - st.lanVuotCuoi > NGUONG.vuotNghi) {
      st.lanVuotCuoi = now;
      st.lichSu = [];
      xl.vuot(dx < 0 ? 'trai' : 'phai');
    }
    xl.nhan('Bàn tay mở · vẫy để đổi vật', 1);
  } else {
    st.lichSu = [];
    xl.nhan('Đã thấy tay', 1);
  }
}

function veTay(ctx, cv, video, dsTay) {
  if (cv.width !== video.videoWidth) {
    cv.width = video.videoWidth;
    cv.height = video.videoHeight;
  }
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineWidth = 3;
  for (const p of dsTay) {
    ctx.strokeStyle = '#4fd8ff';
    ctx.beginPath();
    for (const [a, b] of NOI) {
      ctx.moveTo(p[a].x * cv.width, p[a].y * cv.height);
      ctx.lineTo(p[b].x * cv.width, p[b].y * cv.height);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const q of p) {
      ctx.beginPath();
      ctx.arc(q.x * cv.width, q.y * cv.height, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// xuLy: { xoay(dx, dy), vuot('trai'|'phai'), doiTach(delta), thuPhong(heSo), thuLai(),
//         coLop() → vật thể hiện tại có lớp không, chonLop(so), nhan(chuoi, soTay) }
// camera: 'user' (camera trước) hoặc 'environment' (camera sau, dùng trên điện thoại)
// Trả về { dung() } để tắt camera và dừng nhận diện.
export async function batDauCuChi({ video, lopTay, xuLy, baoTrangThai, camera = 'user', rong = 640, cao = 480 }) {
  baoTrangThai('Đang xin quyền camera…');
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: rong }, height: { ideal: cao }, facingMode: camera },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();

  baoTrangThai('Đang tải mô hình nhận tay…');
  const files = await FilesetResolver.forVisionTasks(WASM);
  const tao = (delegate) =>
    HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });
  let nhanDien;
  try {
    nhanDien = await tao('GPU');
  } catch {
    nhanDien = await tao('CPU');
  }
  baoTrangThai('Camera sẵn sàng');

  const ctx = lopTay.getContext('2d');
  const st = { dangChum: false, diemChumTruoc: null, lichSu: [], lanVuotCuoi: 0, nhaHaiTay: 0, namTu: null, daThu: false };
  let tgTruoc = -1;
  let dangChay = true;

  function vong() {
    if (!dangChay) return;
    requestAnimationFrame(vong);
    if (video.readyState < 2 || video.currentTime === tgTruoc) return;
    tgTruoc = video.currentTime;
    const now = performance.now();
    const kq = nhanDien.detectForVideo(video, now);
    const tay = kq.landmarks || [];
    veTay(ctx, lopTay, video, tay);
    xuLyKetQua(tay, now, st, xuLy);
  }
  vong();

  return {
    dung() {
      dangChay = false;
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      nhanDien.close();
      ctx.clearRect(0, 0, lopTay.width, lopTay.height);
    },
  };
}
