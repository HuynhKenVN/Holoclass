// Các vật thể 3D tự dựng bằng code.
// Mỗi vật thể gồm nhiều "mảnh". Mỗi mảnh có vị trí lắp (home) và vị trí tách (away).
// home/away có thể là Vector3 cố định hoặc hàm theo thời gian t (giây).
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function vatLieu(mau, { phatSang = 0.35, doTrong = 1, kimLoai = 0.1, nham = 0.45 } = {}) {
  const c = new THREE.Color(mau);
  return new THREE.MeshStandardMaterial({
    color: c,
    emissive: c,
    emissiveIntensity: phatSang,
    metalness: kimLoai,
    roughness: nham,
    transparent: doTrong < 1,
    opacity: doTrong,
    depthWrite: doTrong >= 1,
  });
}

const kep = (x, a, b) => Math.min(b, Math.max(a, x));
const TRUC_Y = new THREE.Vector3(0, 1, 0);

// Vật liệu trong suốt hai mặt (cho mặt phẳng hình học, lớp tim…)
function vatLieuTrong(mau, doTrong, phatSang = 0.3) {
  const m = new THREE.MeshStandardMaterial({
    color: mau,
    emissive: mau,
    emissiveIntensity: phatSang,
    roughness: 0.55,
    transparent: true,
    opacity: doTrong,
    side: THREE.DoubleSide,
    depthWrite: doTrong >= 1,
  });
  m.userData.goc = doTrong;
  return m;
}

// Thanh trụ nối hai điểm p, q (dùng làm cạnh, dây dẫn…)
function taoThanh(r, vl) {
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), vl);
}
function datThanh(mesh, p, q) {
  const d = q.clone().sub(p);
  const L = d.length();
  mesh.position.copy(p).addScaledVector(d, 0.5);
  mesh.scale.set(1, Math.max(L, 1e-4), 1);
  if (L > 1e-6) mesh.quaternion.setFromUnitVectors(TRUC_Y, d.divideScalar(L));
}

// Mũi tên 3D (vectơ lực, dòng điện…)
function taoMuiTen(mau, r = 0.03) {
  const vl = vatLieu(mau, { phatSang: 0.9 });
  const g = new THREE.Group();
  const than = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), vl);
  const dau = new THREE.Mesh(new THREE.ConeGeometry(r * 2.8, r * 7, 16), vl);
  g.add(than, dau);
  return {
    g,
    dat(goc, huong, dai) {
      if (dai < 0.03) {
        g.visible = false;
        return;
      }
      g.visible = true;
      const cao = Math.min(r * 7, dai * 0.5);
      dau.scale.setScalar(cao / (r * 7));
      than.scale.set(1, dai - cao, 1);
      than.position.y = (dai - cao) / 2;
      dau.position.y = dai - cao / 2;
      g.position.copy(goc);
      g.quaternion.setFromUnitVectors(TRUC_Y, huong.clone().normalize());
    },
  };
}

// Nhãn chữ luôn quay về phía người xem.
// Ở góc nhìn lật gương, chữ cũng phải lật để sau khi phản chiếu qua tấm nhựa đọc được bình thường.
// Sprite luôn dựng thẳng theo màn hình, không xoay theo camera, nên khi xoay 180° phải tự xoay chữ.
const DS_TEXTURE_CHU = [];
export function latNhan(lat, xoay = false) {
  for (const tex of DS_TEXTURE_CHU) {
    tex.center.set(0.5, 0.5);
    tex.offset.set(0, 0);
    tex.repeat.x = lat ? -1 : 1;
    tex.rotation = xoay ? Math.PI : 0;
  }
}
function taoNhan(chu, { mau = '#ffffff', co = 0.28 } = {}) {
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  const font = 'bold 96px system-ui, "Segoe UI", sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(chu).width) + 48;
  cv.width = w;
  cv.height = 128;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.95)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = mau;
  ctx.fillText(chu, w / 2, 68);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  DS_TEXTURE_CHU.push(tex);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set((co * w) / 128, co, 1);
  sp.renderOrder = 20;
  return sp;
}

// Đặt độ mờ cho mọi vật liệu trong một nhóm (dùng userData.goc làm độ mờ gốc)
function datDoMo(obj, k) {
  obj.traverse((o) => {
    if (!o.material) return;
    const m = o.material;
    if (m.userData.goc == null) {
      m.userData.goc = m.opacity;
      m.transparent = true;
    }
    m.opacity = m.userData.goc * k;
  });
  obj.visible = k > 0.02;
}

// ---------- 1. Hệ Mặt Trời ----------
function heMatTroi() {
  const group = new THREE.Group();
  group.scale.setScalar(0.82);
  group.rotation.x = 0.25;
  const parts = [];
  const quyDao = [];

  const matTroi = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), vatLieu(0xffc23d, { phatSang: 1.2 }));
  const hao = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xffa020, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  matTroi.add(hao);
  group.add(matTroi);

  // [tên, màu, bán kính, quỹ đạo, tốc độ]
  const DS = [
    ['Sao Thủy', 0xa8a8a8, 0.06, 0.72, 1.7],
    ['Sao Kim', 0xe8c07d, 0.1, 0.98, 1.25],
    ['Trái Đất', 0x3d8bff, 0.11, 1.26, 1.0],
    ['Sao Hỏa', 0xe0582e, 0.08, 1.5, 0.8],
    ['Sao Mộc', 0xd9a46a, 0.24, 1.85, 0.45],
    ['Sao Thổ', 0xead28e, 0.2, 2.22, 0.34],
    ['Sao Thiên Vương', 0x8de6ee, 0.14, 2.5, 0.25],
    ['Sao Hải Vương', 0x4f6bff, 0.14, 2.75, 0.2],
  ];

  // Khi tách: Mặt Trời và các hành tinh xếp thành một hàng để so sánh kích thước.
  const banKinh = [0.42, ...DS.map((d) => d[2])];
  const KHE = 0.14;
  const tong = banKinh.reduce((s, r) => s + 2 * r, 0) + KHE * (banKinh.length - 1);
  let x = -tong / 2;
  const hang = banKinh.map((r) => {
    const c = x + r;
    x += 2 * r + KHE;
    return c;
  });

  parts.push({ obj: matTroi, home: V(0, 0, 0), away: V(hang[0], 0, 0) });

  let mat = null;
  DS.forEach(([ten, mau, r, o, w], i) => {
    const hanh = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), vatLieu(mau, { phatSang: 0.45 }));
    group.add(hanh);
    const pha = i * 1.7;
    parts.push({
      obj: hanh,
      home: (t) => V(Math.cos(pha + w * t * 0.6) * o, 0, -Math.sin(pha + w * t * 0.6) * o),
      away: V(hang[i + 1], 0, 0),
    });

    if (ten === 'Sao Thổ') {
      const vanh = new THREE.Mesh(new THREE.RingGeometry(r * 1.3, r * 2, 64), vatLieu(0xd8c690, { phatSang: 0.4, doTrong: 0.75 }));
      vanh.material.side = THREE.DoubleSide;
      vanh.rotation.x = -Math.PI / 2 + 0.45;
      hanh.add(vanh);
    }
    if (ten === 'Trái Đất') {
      mat = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), vatLieu(0xdddddd, { phatSang: 0.3 }));
      hanh.add(mat);
    }

    const diem = [];
    for (let k = 0; k <= 128; k++) {
      const a = (k / 128) * Math.PI * 2;
      diem.push(V(Math.cos(a) * o, 0, Math.sin(a) * o));
    }
    const duong = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(diem),
      new THREE.LineBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0.35 })
    );
    group.add(duong);
    quyDao.push(duong);
  });

  return {
    ten: 'Hệ Mặt Trời',
    moTa: 'Mặt Trời và 8 hành tinh quay quanh. Tách ra: các hành tinh xếp hàng theo thứ tự để so sánh kích thước.',
    group,
    parts,
    capNhat(t, e) {
      for (const d of quyDao) d.material.opacity = 0.35 * (1 - e);
      if (mat) mat.position.set(Math.cos(t * 2.5) * 0.19, 0, Math.sin(t * 2.5) * 0.19);
    },
  };
}

// ---------- 2. DNA xoắn kép ----------
function dna() {
  const group = new THREE.Group();
  const parts = [];
  const N = 22;
  const R = 0.55;
  const DY = 0.15;
  const DTH = 0.48;
  const MAU = { A: 0xff5577, T: 0xffd25a, G: 0x4dffa0, C: 0x5aa8ff };
  const vlBase = Object.fromEntries(Object.entries(MAU).map(([k, m]) => [k, vatLieu(m, { phatSang: 0.55 })]));
  const vlKhung = vatLieu(0xd6ecff, { phatSang: 0.5 });
  const CAP = ['AT', 'TA', 'GC', 'CG'];

  const geoCau = new THREE.SphereGeometry(0.075, 20, 14);
  const dai = R - 0.02;
  const geoThanh = new THREE.CylinderGeometry(0.035, 0.035, dai, 10);
  geoThanh.rotateZ(Math.PI / 2);
  geoThanh.translate(dai / 2, 0, 0);

  for (let i = 0; i < N; i++) {
    const y = (i - (N - 1) / 2) * DY;
    const th = i * DTH;
    const cap = CAP[(i * 7 + (i >> 1)) % 4];
    for (let m = 0; m < 2; m++) {
      const goc = th + m * Math.PI;
      const nua = new THREE.Group();
      nua.rotation.y = goc;
      const cau = new THREE.Mesh(geoCau, vlKhung);
      cau.position.x = R;
      nua.add(cau);
      nua.add(new THREE.Mesh(geoThanh, vlBase[cap[m]]));
      group.add(nua);
      const huong = V(Math.cos(goc), 0, -Math.sin(goc));
      parts.push({ obj: nua, home: V(0, y, 0), away: huong.multiplyScalar(0.95).setY(y) });
    }
  }

  return {
    ten: 'DNA xoắn kép',
    moTa: 'Hai mạch xoắn nối bằng các cặp base A–T (đỏ–vàng) và G–C (xanh lá–xanh dương). Tách ra: hai mạch rời nhau như khi DNA nhân đôi.',
    group,
    parts,
  };
}

// ---------- 3. Núi lửa ----------
function nuiLua() {
  const group = new THREE.Group();
  group.position.y = 0.05;
  group.scale.setScalar(0.85);
  const parts = [];

  const nen = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.25, 64), vatLieu(0x6b4a2b, { phatSang: 0.25 }));
  group.add(nen);
  parts.push({ obj: nen, home: V(0, -1.2, 0), away: V(0, -1.65, 0) });

  const buong = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 24), vatLieu(0xff4a1c, { phatSang: 1.1 }));
  buong.scale.y = 0.6;
  group.add(buong);
  parts.push({ obj: buong, home: V(0, -0.85, 0), away: V(0, -0.8, 1.3) });

  const ong = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.6, 16), vatLieu(0xff6a1c, { phatSang: 1.0 }));
  group.add(ong);
  parts.push({ obj: ong, home: V(0, -0.1, 0), away: V(0, 0.1, 1.3) });

  const lop = [
    { rt: 0.95, rb: 1.7, h: 0.8, y: -0.675, mau: 0x8a5a3c, yTach: -0.85 },
    { rt: 0.5, rb: 0.95, h: 0.6, y: 0.025, mau: 0x7a4e33, yTach: 0.05 },
    { rt: 0.18, rb: 0.5, h: 0.45, y: 0.55, mau: 0x5e3d29, yTach: 0.85 },
  ];
  let dinh = null;
  for (const l of lop) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(l.rt, l.rb, l.h, 48), vatLieu(l.mau, { phatSang: 0.3, doTrong: 0.55 }));
    group.add(m);
    parts.push({ obj: m, home: V(0, l.y, 0), away: V(0, l.yTach, 0) });
    dinh = { mesh: m, h: l.h };
  }
  const miengNui = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), vatLieu(0xff3a10, { phatSang: 1.3 }));
  miengNui.rotation.x = -Math.PI / 2;
  miengNui.position.y = dinh.h / 2 + 0.003;
  dinh.mesh.add(miengNui);

  // Tia dung nham phun lên
  const SO = 90;
  const viTri = new Float32Array(SO * 3);
  const pha = Array.from({ length: SO }, () => [Math.random(), Math.random() * Math.PI * 2, 0.3 + Math.random() * 0.7]);
  const geoHat = new THREE.BufferGeometry();
  geoHat.setAttribute('position', new THREE.BufferAttribute(viTri, 3));
  const hat = new THREE.Points(
    geoHat,
    new THREE.PointsMaterial({ color: 0xff8a3a, size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  group.add(hat);
  parts.push({ obj: hat, home: V(0, 0.8, 0), away: V(0, 1.1, 0) });

  return {
    ten: 'Núi lửa (cắt lớp)',
    moTa: 'Buồng magma dưới lòng đất đẩy dung nham lên qua ống phun. Tách ra: các lớp đất nâng lên, buồng magma và ống phun được kéo ra trước.',
    group,
    parts,
    capNhat(t) {
      for (let i = 0; i < SO; i++) {
        const [p, g, s] = pha[i];
        const k = (p + t * 0.45 * s) % 1;
        const r = 0.05 + k * 0.45;
        viTri[i * 3] = Math.cos(g) * r;
        viTri[i * 3 + 1] = k * 1.1;
        viTri[i * 3 + 2] = Math.sin(g) * r;
      }
      geoHat.attributes.position.needsUpdate = true;
    },
  };
}

// ---------- 4. Nguyên tử Carbon ----------
function nguyenTu() {
  const group = new THREE.Group();
  const parts = [];

  const geoHat = new THREE.SphereGeometry(0.17, 24, 16);
  const vlProton = vatLieu(0xff4d4d, { phatSang: 0.55 });
  const vlNeutron = vatLieu(0x9fb3c8, { phatSang: 0.35 });
  const N = 12;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.39996;
    const huong = V(Math.cos(th) * r, y, Math.sin(th) * r);
    const m = new THREE.Mesh(geoHat, i % 2 ? vlNeutron : vlProton);
    group.add(m);
    parts.push({ obj: m, home: huong.clone().multiplyScalar(0.27), away: huong.clone().multiplyScalar(1.15) });
  }

  const geoE = new THREE.SphereGeometry(0.08, 16, 12);
  const vlE = vatLieu(0x6fd3ff, { phatSang: 1.2 });
  const vongs = [];
  // [bán kính, số electron, góc nghiêng, tốc độ]
  const LOP = [
    [1.0, 2, new THREE.Euler(1.2, 0, 0.3), 2.2],
    [1.7, 2, new THREE.Euler(0.4, 0.6, -0.5), 1.3],
    [1.7, 2, new THREE.Euler(-0.7, -0.4, 0.9), 1.1],
  ];
  const TACH = 1.25;
  for (const [R, so, nghieng, w] of LOP) {
    const q = new THREE.Quaternion().setFromEuler(nghieng);
    const vong = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.01, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0.45 })
    );
    vong.quaternion.copy(q);
    group.add(vong);
    vongs.push(vong);
    for (let k = 0; k < so; k++) {
      const pha = (k / so) * Math.PI * 2;
      const e = new THREE.Mesh(geoE, vlE);
      group.add(e);
      const tai = (rr) => (t) => V(Math.cos(pha + w * t) * rr, Math.sin(pha + w * t) * rr, 0).applyQuaternion(q);
      parts.push({ obj: e, home: tai(R), away: tai(R * TACH) });
    }
  }

  return {
    ten: 'Nguyên tử Carbon',
    moTa: 'Hạt nhân gồm 6 proton (đỏ) và 6 neutron (xám), 6 electron (xanh) quay quanh. Tách ra: hạt nhân bung ra để đếm từng hạt.',
    group,
    parts,
    capNhat(t, e) {
      const s = 1 + (TACH - 1) * e;
      for (const v of vongs) v.scale.setScalar(s);
    },
  };
}

// ---------- 5. Sợi dây quấn hình lập phương (Toán 12) ----------
// Lập phương ABCD.A'B'C'D' cạnh 10, dây áp sát các mặt nối A với C'. Dây ngắn nhất?
// Tách = trải mặt bên BCC'B' quay quanh cạnh BB' cho nằm cùng mặt phẳng với ABB'A'.
function hinhLapPhuong() {
  const group = new THREE.Group();
  const trong = new THREE.Group();
  const khung = new THREE.Group();
  group.add(trong);
  trong.add(khung);

  const a = 1.5;
  const h = a / 2;
  const y0 = -a / 2;
  const y1 = y0 + a;
  const A = V(-h, y0, h), B = V(h, y0, h), C = V(h, y0, -h), D = V(-h, y0, -h);
  const A1 = V(-h, y1, h), B1 = V(h, y1, h), C1 = V(h, y1, -h), D1 = V(-h, y1, -h);
  const M = V(h, y0 + a / 2, h); // trung điểm BB'

  const canh = (nhom, p, q, vl, r = 0.018) => {
    const c = taoThanh(r, vl);
    datThanh(c, p, q);
    nhom.add(c);
  };
  const mat = (nhom, pts, mau, doTrong) => {
    const [p, q, r, s] = pts;
    const geo = new THREE.BufferGeometry().setFromPoints([p, q, r, p, r, s]);
    geo.computeVertexNormals();
    nhom.add(new THREE.Mesh(geo, vatLieuTrong(mau, doTrong)));
  };
  const nhan = (nhom, chu, p, lech, o) => {
    const n = taoNhan(chu, { co: 0.24, ...o });
    n.position.copy(p).add(lech);
    nhom.add(n);
    return n;
  };
  const vlDay = vatLieu(0xffe14d, { phatSang: 1 });

  // Mặt trước ABB'A' (đứng yên)
  const truoc = new THREE.Group();
  khung.add(truoc);
  mat(truoc, [A, B, B1, A1], 0x3d8bff, 0.25);
  const vlCanh = vatLieu(0xdff1ff, { phatSang: 0.6 });
  for (const [p, q] of [[A, B], [B, B1], [B1, A1], [A1, A]]) canh(truoc, p, q, vlCanh);
  canh(truoc, A, M, vlDay, 0.036);
  nhan(truoc, 'A', A, V(-0.18, -0.12, 0.05));
  nhan(truoc, 'B', B, V(0.02, -0.2, 0.12));
  nhan(truoc, "A'", A1, V(-0.2, 0.1, 0.05));
  nhan(truoc, "B'", B1, V(0.02, 0.2, 0.12));
  nhan(truoc, 'M', M, V(-0.2, 0.06, 0.12), { mau: '#ffe14d' });
  nhan(truoc, '10', A.clone().lerp(B, 0.5), V(0, -0.2, 0.1), { mau: '#bfe9ff', co: 0.2 });

  // Mặt bên BCC'B': quay quanh trục đứng qua B (cạnh BB')
  const ben = new THREE.Group();
  ben.position.set(B.x, 0, B.z);
  khung.add(ben);
  const r = (p) => p.clone().sub(V(B.x, 0, B.z)); // toạ độ so với trục quay
  mat(ben, [r(B), r(C), r(C1), r(B1)], 0x59ffa0, 0.28);
  const vlCanhBen = vatLieu(0xdff1ff, { phatSang: 0.6 });
  for (const [p, q] of [[B, C], [C, C1], [C1, B1]]) canh(ben, r(p), r(q), vlCanhBen);
  canh(ben, r(M), r(C1), vlDay, 0.036);
  nhan(ben, 'C', r(C), V(0.18, -0.14, 0));
  nhan(ben, "C'", r(C1), V(0.2, 0.12, 0));
  nhan(ben, '10', r(C).lerp(r(C1), 0.5), V(0.2, 0, 0), { mau: '#bfe9ff', co: 0.2 });

  // Phần còn lại của khối (mờ dần khi trải)
  const phu = new THREE.Group();
  khung.add(phu);
  for (const [pts, mau] of [[[A, D, D1, A1], 0x9bb3c9], [[D, C, C1, D1], 0x9bb3c9], [[A1, B1, C1, D1], 0x9bb3c9], [[A, B, C, D], 0x9bb3c9]]) mat(phu, pts, mau, 0.08);
  const vlCanhPhu = vatLieu(0xdff1ff, { phatSang: 0.5, doTrong: 0.9 });
  for (const [p, q] of [[A, D], [D, C], [D, D1], [D1, C1], [A1, D1], [B, C], [C, C1], [B1, C1]]) canh(phu, p, q, vlCanhPhu, 0.014);
  nhan(phu, 'D', D, V(-0.18, -0.12, 0));
  nhan(phu, "D'", D1, V(-0.2, 0.12, 0));

  // Đường "đoán": A → C (đường chéo đáy) → C' — dài 10√2 + 10 ≈ 24,1
  const doan = new THREE.Group();
  khung.add(doan);
  const vlDo = vatLieu(0xff5a5a, { phatSang: 0.9, doTrong: 0.95 });
  canh(doan, A, C, vlDo, 0.026);
  canh(doan, C, C1, vlDo, 0.026);
  nhan(doan, '≈ 24,1', A.clone().lerp(C, 0.5), V(0, -0.16, 0), { mau: '#ff8a8a', co: 0.2 });

  // Kết quả khi trải phẳng
  const ketQua = new THREE.Group();
  khung.add(ketQua);
  nhan(ketQua, '10√5 ≈ 22,4', V(-h + 0.6, y1 - 0.32, h), V(0, 0, 0.1), { mau: '#ffe14d', co: 0.26 });
  nhan(ketQua, '20', V(h, y0, h), V(0, -0.42, 0.1), { mau: '#bfe9ff', co: 0.22 });

  return {
    ten: 'Dây quấn hình lập phương',
    moTa: "Bài toán: hình lập phương ABCD.A'B'C'D' cạnh 10. Sợi dây áp sát các mặt nối A với C'. Dây ngắn nhất dài bao nhiêu? Tách ra: trải mặt BCC'B' ra phẳng.",
    group,
    parts: [],
    capNhat(t, e) {
      ben.rotation.y = (-Math.PI / 2) * e;
      datDoMo(phu, 1 - 0.75 * kep(e * 1.5, 0, 1));
      datDoMo(doan, 1 - kep(e * 2.5, 0, 1));
      datDoMo(ketQua, kep((e - 0.75) * 4, 0, 1));
      trong.rotation.y = -0.65 * (1 - e);
      khung.position.x = (-a / 2) * e;
      trong.scale.setScalar(1 - 0.12 * e);
    },
    chuThich(e) {
      if (e > 0.5) return "Trải phẳng: hai mặt thành hình chữ nhật 20 × 10, dây thành đường thẳng AC' = √(20² + 10²) = 10√5 ≈ 22,4. Dây cắt BB' tại trung điểm M.";
      return "Đường đỏ A → C → C' dài 10√2 + 10 ≈ 24,1. Dây vàng qua M (trung điểm BB') ngắn hơn. Vì sao? Tách ra để trải phẳng.";
    },
  };
}

// ---------- 7. Quả tim đang đập (Sinh học) ----------
// Bóc dần từng lớp từ ngoài vào: màng ngoài tim → mạch vành → cơ tim → mạch máu lớn → còn 4 buồng tim, van và dòng máu.
function traiTim() {
  const group = new THREE.Group();

  const CO = 1.1;
  // Biến một điểm trên mặt cầu đơn vị thành điểm trên bề mặt hình quả tim
  const diemTim = (d) => {
    const p = d.clone().normalize();
    const { x, y, z } = p;
    const s = y < 0 ? 1 - 0.82 * Math.pow(-y, 1.7) : 1 - 0.12 * y * y;
    let yy = y;
    if (y > 0.55) yy -= 0.16 * ((y - 0.55) / 0.45) * Math.exp(-(x * x) / 0.04);
    return V(x * s * 0.85 * CO, yy * 1.05 * CO, z * s * 0.7 * CO);
  };
  const geoVo = (k) => {
    const g = new THREE.SphereGeometry(1, 72, 56);
    const pos = g.attributes.position;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i);
      const q = diemTim(tmp).multiplyScalar(k);
      pos.setXYZ(i, q.x, q.y, q.z);
    }
    g.computeVertexNormals();
    return g;
  };
  const ong = (diem, r, mau, phatSang = 0.45) =>
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem.map((p) => V(...p))), 64, r, 14, false),
      vatLieuTrong(mau, 1, phatSang)
    );

  // Lớp 3: cơ tim
  const coTim = new THREE.Mesh(geoVo(1), vatLieuTrong(0xc0394a, 1, 0.25));

  // Lớp 1: màng ngoài tim (trong mờ)
  const mangNgoai = new THREE.Mesh(geoVo(1.07), vatLieuTrong(0xffd2a0, 0.28, 0.35));

  // Lớp 2: mạch vành chạy trên bề mặt cơ tim
  const machVanh = new THREE.Group();
  const duongVanh = (dirs, mau, r = 0.035) => {
    const cong = new THREE.CatmullRomCurve3(dirs.map((d) => V(...d)));
    const diem = cong.getPoints(40).map((p) => diemTim(p).multiplyScalar(1.015));
    machVanh.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem), 80, r, 8), vatLieuTrong(mau, 1, 0.6)));
  };
  duongVanh([[0.25, 0.55, 0.8], [0.3, 0.0, 0.95], [0.35, -0.55, 0.75], [0.2, -0.95, 0.25]], 0xff2a2a, 0.04); // ĐM liên thất trước
  duongVanh([[-0.25, 0.45, 0.85], [-0.75, 0.35, 0.55], [-0.95, 0.2, -0.1], [-0.6, 0.1, -0.8], [-0.1, -0.2, -0.98]], 0xff2a2a, 0.04); // ĐM vành phải
  duongVanh([[0.3, 0.5, 0.8], [0.8, 0.45, 0.35], [0.9, 0.3, -0.3], [0.5, 0.2, -0.85]], 0xff2a2a); // ĐM mũ
  duongVanh([[0.3, 0.1, 0.95], [0.65, -0.25, 0.7], [0.7, -0.6, 0.35]], 0xff2a2a, 0.028); // nhánh chéo
  duongVanh([[-0.6, 0.3, 0.75], [-0.55, -0.2, 0.75], [-0.3, -0.6, 0.65]], 0xff2a2a, 0.028); // nhánh bờ phải
  duongVanh([[0.12, 0.5, 0.86], [0.15, 0.0, 0.99], [0.15, -0.6, 0.8]], 0x4a6dff, 0.03); // tĩnh mạch tim lớn
  duongVanh([[-0.2, 0.3, -0.95], [0.2, -0.3, -0.93], [0.1, -0.8, -0.55]], 0x4a6dff, 0.03); // tĩnh mạch tim giữa

  // Lớp 4: mạch máu lớn
  const machLon = new THREE.Group();
  const DO = 0xe8283c;
  const XANH = 0x3a6bff;
  // Động mạch chủ: đi lên, uốn cong rồi đi xuống phía sau
  const dmChu = [[0.0, 0.4, 0.05], [-0.05, 1.1, 0.1], [0.15, 1.5, -0.1], [0.45, 1.35, -0.4], [0.5, 0.5, -0.55], [0.5, -0.4, -0.6]];
  machLon.add(ong(dmChu, 0.14, DO));
  machLon.add(ong([[0.02, 1.45, -0.02], [0.0, 1.85, 0.0]], 0.05, DO));
  machLon.add(ong([[0.18, 1.5, -0.12], [0.2, 1.9, -0.12]], 0.05, DO));
  machLon.add(ong([[0.33, 1.45, -0.27], [0.4, 1.85, -0.3]], 0.05, DO));
  // Động mạch phổi: từ tâm thất phải đi lên rồi chia đôi
  const dmPhoi = [[-0.05, 0.3, 0.4], [0.05, 0.85, 0.4], [0.15, 1.0, 0.25]];
  machLon.add(ong(dmPhoi, 0.12, XANH));
  machLon.add(ong([[0.15, 1.0, 0.25], [0.45, 1.05, 0.05], [0.8, 1.0, -0.1]], 0.08, XANH));
  machLon.add(ong([[0.15, 1.0, 0.25], [-0.2, 1.05, 0.05], [-0.6, 1.0, -0.15]], 0.08, XANH));
  // Tĩnh mạch chủ trên / dưới đổ vào tâm nhĩ phải
  machLon.add(ong([[-0.5, 0.55, 0.05], [-0.52, 1.0, 0.02], [-0.55, 1.55, 0.0]], 0.12, XANH));
  machLon.add(ong([[-0.48, 0.15, -0.05], [-0.5, -0.4, -0.1], [-0.52, -0.95, -0.15]], 0.12, XANH));
  // Tĩnh mạch phổi đổ vào tâm nhĩ trái
  machLon.add(ong([[0.4, 0.5, -0.25], [0.7, 0.62, -0.4], [1.0, 0.62, -0.45]], 0.06, DO));
  machLon.add(ong([[0.4, 0.45, -0.25], [0.65, 0.35, -0.45], [0.95, 0.3, -0.55]], 0.06, DO));

  // Lõi: 4 buồng tim, van, dòng máu (luôn hiện)
  const loi = new THREE.Group();
  const taoBuong = (mau, p, r) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), vatLieuTrong(mau, 0.5, 0.45));
    m.position.set(...p);
    m.userData.r = r;
    m.scale.set(...r);
    loi.add(m);
    return m;
  };
  const nhiPhai = taoBuong(0x4a7dff, [-0.45, 0.45, 0.1], [0.36, 0.33, 0.33]);
  const nhiTrai = taoBuong(0xff4a5a, [0.4, 0.5, -0.2], [0.33, 0.3, 0.3]);
  const thatPhai = taoBuong(0x4a7dff, [-0.28, -0.15, 0.2], [0.36, 0.48, 0.3]);
  const thatTrai = taoBuong(0xff4a5a, [0.22, -0.2, -0.05], [0.36, 0.55, 0.36]);
  const vlVan = vatLieu(0xfff2b0, { phatSang: 0.9 });
  const taoVan = (p, xoay) => {
    const v = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 32), vlVan);
    v.position.set(...p);
    v.rotation.set(...xoay);
    loi.add(v);
  };
  taoVan([-0.38, 0.14, 0.18], [Math.PI / 2, 0, 0.2]); // van ba lá
  taoVan([0.33, 0.14, -0.12], [Math.PI / 2, 0, -0.2]); // van hai lá
  taoVan([0.0, 0.36, 0.05], [Math.PI / 2, 0, 0]); // van động mạch chủ
  taoVan([-0.05, 0.28, 0.38], [Math.PI / 2, 0, 0]); // van động mạch phổi

  // Dòng máu: xanh = máu nghèo oxy (bên phải tim), đỏ = máu giàu oxy (bên trái tim)
  const dongMau = (diem, mau, so) => {
    const cong = new THREE.CatmullRomCurve3(diem.map((p) => V(...p)));
    const viTri = new Float32Array(so * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(viTri, 3));
    const hat = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: mau, size: 0.07, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    loi.add(hat);
    const tmp = new THREE.Vector3();
    return (t) => {
      for (let i = 0; i < so; i++) {
        cong.getPointAt((i / so + t * 0.18) % 1, tmp);
        viTri.set([tmp.x, tmp.y, tmp.z], i * 3);
      }
      geo.attributes.position.needsUpdate = true;
    };
  };
  const mauXanh = dongMau(
    [[-0.55, 1.5, 0], [-0.5, 0.6, 0.05], [-0.4, 0.15, 0.15], [-0.3, -0.35, 0.25], [-0.15, 0.05, 0.38], [-0.05, 0.3, 0.4], [0.05, 0.85, 0.4], [0.15, 1.0, 0.25], [0.45, 1.05, 0.05], [0.8, 1.0, -0.1]],
    0x6f9bff,
    46
  );
  const mauDo = dongMau(
    [[1.0, 0.62, -0.45], [0.4, 0.5, -0.2], [0.32, 0.12, -0.12], [0.25, -0.5, -0.05], [0.1, -0.05, 0.0], [0.0, 0.4, 0.05], [-0.05, 1.1, 0.1], [0.15, 1.5, -0.1], [0.45, 1.35, -0.4], [0.5, 0.5, -0.55]],
    0xff5a6a,
    46
  );

  // Nhãn tên các phần (hiện khi đã bóc cơ tim)
  const nhanBuong = new THREE.Group();
  loi.add(nhanBuong);
  for (const [chu, p] of [
    ['Tâm nhĩ phải', [-0.95, 0.55, 0.3]],
    ['Tâm nhĩ trái', [0.95, 0.7, 0]],
    ['Tâm thất phải', [-0.95, -0.25, 0.3]],
    ['Tâm thất trái', [0.85, -0.45, 0]],
  ]) {
    const n = taoNhan(chu, { co: 0.13 });
    n.position.set(...p);
    nhanBuong.add(n);
  }
  const nhanMach = new THREE.Group();
  machLon.add(nhanMach);
  for (const [chu, p, mau] of [
    ['ĐM chủ', [0.25, 2.05, -0.1], '#ff8a95'],
    ['ĐM phổi', [-0.75, 1.15, 0.2], '#8fb0ff'],
    ['TM chủ', [-0.85, 1.6, 0], '#8fb0ff'],
  ]) {
    const n = taoNhan(chu, { co: 0.13, mau });
    n.position.set(...p);
    nhanMach.add(n);
  }

  // Thứ tự vẽ lớp trong suốt: trong cùng vẽ trước
  const thuTu = (obj, k) => obj.traverse((o) => (o.renderOrder = k));
  thuTu(loi, -2);
  thuTu(machLon, 0);
  thuTu(coTim, 1);
  thuTu(machVanh, 2);
  thuTu(mangNgoai, 3);

  // Mỗi phần nằm trong một "khung" riêng: bật/tắt độc lập, và dời ra xa được khi tách
  const PHAN = [
    { ten: '1 · Màng ngoài tim', obj: mangNgoai, dap: true },
    { ten: '2 · Mạch vành', obj: machVanh, dap: true },
    { ten: '3 · Cơ tim', obj: coTim, dap: true },
    { ten: '4 · Mạch máu lớn', obj: machLon, dap: false },
    { ten: 'Buồng tim · van · dòng máu', obj: loi, dap: false, coDinh: true },
  ];
  for (const ph of PHAN) {
    ph.khung = new THREE.Group();
    ph.nghieng = new THREE.Group();
    ph.nghieng.rotation.z = 0.35; // mỏm tim lệch sang trái cơ thể (bên phải người nhìn)
    ph.nghieng.position.y = -0.3;
    ph.nghieng.add(ph.obj);
    ph.khung.add(ph.nghieng);
    group.add(ph.khung);
    ph.hien = 1;
    ph.dich = V(0, 0, 0);
    ph.nhan = taoNhan(ph.ten, { co: 0.17, mau: '#ffe08a' });
    ph.nhan.position.set(0, -1.8, 0);
    ph.khung.add(ph.nhan);
    ph.mats = [];
    ph.obj.traverse((o) => o.material && !o.isSprite && ph.mats.push(o.material));
  }
  const lop = PHAN.slice(0, 4);
  const an = [false, false, false, false];
  const TEN_LOP = ['Màng ngoài tim', 'Mạch vành', 'Cơ tim', 'Mạch máu lớn'];
  const doiLop = (k) => {
    an[k] = !an[k];
    return `${an[k] ? 'Tắt' : 'Bật'} lớp ${k + 1}: ${TEN_LOP[k]}`;
  };

  return {
    ten: 'Quả tim đang đập',
    moTa: 'Tim co bóp ~70 lần/phút. Giơ 1–4 ngón để bật/tắt: 1 màng ngoài tim, 2 mạch vành, 3 cơ tim, 4 mạch máu lớn. Tách ra: các phần đang bật dàn thành hàng ngang để xem cùng lúc.',
    group,
    parts: [],
    capNhat(t, e) {
      // Nhịp tim: tâm nhĩ co trước, tâm thất co sau
      const T = 0.85;
      const p = (t % T) / T;
      const nhi = p < 0.16 ? Math.sin((p / 0.16) * Math.PI) : 0;
      const that = p > 0.16 && p < 0.5 ? Math.sin(((p - 0.16) / 0.34) * Math.PI) : 0;
      for (const ph of PHAN) if (ph.dap) ph.nghieng.scale.set(1 - 0.045 * that + 0.01 * nhi, 1 - 0.03 * that, 1 - 0.05 * that);
      for (const b of [nhiPhai, nhiTrai]) b.scale.set(...b.userData.r.map((r) => r * (1 - 0.15 * nhi)));
      for (const b of [thatPhai, thatTrai]) b.scale.set(...b.userData.r.map((r) => r * (1 - 0.12 * that)));
      mauXanh(t);
      mauDo(t);

      // Bật/tắt từng lớp (mờ dần cho mượt)
      lop.forEach((l, k) => {
        l.hien += ((an[k] ? 0 : 1) - l.hien) * 0.15;
        l.khung.visible = l.hien > 0.02;
        for (const m of l.mats) {
          m.opacity = m.userData.goc * l.hien;
          m.depthWrite = m.userData.goc >= 1 && l.hien > 0.95;
        }
      });

      // Tách: các phần đang bật xếp thành một hàng ngang, từ ngoài vào trong
      const dangHien = PHAN.filter((ph, k) => ph.coDinh || !an[k]);
      const KHOANG = 1.0;
      dangHien.forEach((ph, i) => {
        ph.dich = V((i - (dangHien.length - 1) / 2) * KHOANG, 0, 0);
      });
      const co = 1 - 0.58 * e;
      for (const ph of PHAN) {
        ph.khung.position.lerp(ph.dich.clone().multiplyScalar(e), 0.15);
        ph.khung.scale.setScalar(co);
        datDoMo(ph.nhan, kep((e - 0.3) * 2.5, 0, 1) * ph.hien);
      }

      // Nhãn buồng tim / mạch máu: hiện khi cơ tim tắt hoặc khi đã tách ra
      const thayLoi = Math.max(1 - lop[2].hien, kep((e - 0.4) * 2, 0, 1));
      datDoMo(nhanBuong, kep((thayLoi - 0.5) * 3, 0, 1));
      datDoMo(nhanMach, kep((thayLoi - 0.5) * 3, 0, 1));
    },
    chuThich() {
      const ds = TEN_LOP.map((ten, k) => `${k + 1} ${ten} ${an[k] ? '✗' : '✓'}`).join(' · ');
      return `${ds}. Giơ 1–4 ngón (gập ngón cái), giữ yên để bật/tắt.`;
    },
    chonLop(so) {
      return so >= 1 && so <= 4 ? doiLop(so - 1) : null;
    },
    phim(code) {
      const k = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
      return k < 0 ? null : doiLop(k);
    },
  };
}

// ---------- 6. Máy phát điện xoay chiều (Vật lí 12) ----------
// Khung dây quay đều trong từ trường đều B: Φ = BS·cos(ωt), e = ωBS·sin(ωt).
function mayPhatDien() {
  const group = new THREE.Group();
  group.position.y = -0.15;
  const parts = [];
  const OMEGA = 1.2; // rad/s, quay chậm để dễ quan sát

  // Nam châm
  const taoNamCham = (x, mau, chu) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.5, 1.3), vatLieu(mau, { phatSang: 0.45 }));
    const n = taoNhan(chu, { co: 0.42 });
    n.position.set(0, 1.0, 0);
    m.add(n);
    group.add(m);
    return m;
  };
  const N = taoNamCham(-1.65, 0xff4d4d, 'N');
  const Sc = taoNamCham(1.65, 0x4d7dff, 'S');
  parts.push({ obj: N, home: V(-1.65, 0, 0), away: V(-2.15, 0, 0) });
  parts.push({ obj: Sc, home: V(1.65, 0, 0), away: V(2.15, 0, 0) });

  // Đường sức từ B: từ cực N sang cực S, có mũi tên chạy theo chiều B
  const truongB = new THREE.Group();
  group.add(truongB);
  const vlDuong = new THREE.MeshBasicMaterial({ color: 0x5fd0ff, transparent: true, opacity: 0.22 });
  const vlMui = new THREE.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.8 });
  const muiChay = [];
  for (const y of [-0.5, 0, 0.5]) {
    for (const z of [-0.45, 0, 0.45]) {
      const d = taoThanh(0.008, vlDuong);
      datThanh(d, V(-1.33, y, z), V(1.33, y, z));
      truongB.add(d);
      for (let k = 0; k < 3; k++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 10), vlMui);
        c.rotation.z = -Math.PI / 2; // chỉ theo +x
        c.userData = { y, z, pha: k / 3 };
        truongB.add(c);
        muiChay.push(c);
      }
    }
  }
  const nhanB = taoNhan('B', { mau: '#8fe3ff', co: 0.3 });
  nhanB.position.set(-1.05, -0.78, 0.45);
  group.add(nhanB);

  // Khung dây (3 vòng) quay quanh trục thẳng đứng
  const KZ = 0.8;
  const KY = 0.7;
  const cuon = new THREE.Group();
  group.add(cuon);
  const vlDong = vatLieu(0xffa94d, { phatSang: 0.55, kimLoai: 0.6, nham: 0.3 });
  for (const dx of [-0.05, 0, 0.05]) {
    const goc = [V(dx, -KY, -KZ), V(dx, -KY, KZ), V(dx, KY, KZ), V(dx, KY, -KZ)];
    for (let i = 0; i < 4; i++) {
      const c = taoThanh(0.025, vlDong);
      datThanh(c, goc[i], goc[(i + 1) % 4]);
      cuon.add(c);
    }
  }
  const mien = new THREE.Mesh(new THREE.PlaneGeometry(2 * KZ, 2 * KY), vatLieuTrong(0xffa94d, 0.1, 0.4));
  mien.rotation.y = Math.PI / 2;
  cuon.add(mien);
  const nhanS = taoNhan('S (diện tích)', { mau: '#ffc98a', co: 0.13 });
  nhanS.position.set(0, -0.45, 0.35);
  cuon.add(nhanS);

  // Trục quay, vành khuyên, chổi quét, bóng đèn
  const vlTruc = vatLieu(0xb8c6d4, { phatSang: 0.25, kimLoai: 0.7, nham: 0.3 });
  const truc = taoThanh(0.04, vlTruc);
  datThanh(truc, V(0, -1.4, 0), V(0, 0.95, 0));
  group.add(truc);
  const boVanh = new THREE.Group();
  group.add(boVanh);
  parts.push({ obj: boVanh, home: V(0, 0, 0), away: V(0, -0.35, 0) });
  const vlChoi = vatLieu(0x444c55, { phatSang: 0.2 });
  const vlDay = vatLieu(0xdddddd, { phatSang: 0.4 });
  const den = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), vatLieu(0xfff1a0, { phatSang: 0.1 }));
  den.position.set(0.95, -1.25, 0.55);
  boVanh.add(den);
  for (const y of [-1.0, -1.2]) {
    const v = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 32), vlDong);
    v.rotation.x = Math.PI / 2;
    v.position.y = y;
    boVanh.add(v);
    const choi = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.06), vlChoi);
    choi.position.set(0.19, y, 0);
    boVanh.add(choi);
    const day = taoThanh(0.012, vlDay);
    datThanh(day, V(0.24, y, 0), V(0.95, -1.25, 0.55).add(V(0, y + 1.1, 0).multiplyScalar(0.5)));
    boVanh.add(day);
  }
  const nhanDen = taoNhan('Đèn', { co: 0.14 });
  nhanDen.position.set(0.95, -1.5, 0.55);
  boVanh.add(nhanDen);

  // Vectơ: pháp tuyến n, dòng điện I và lực từ F trên hai cạnh cắt đường sức
  const muiN = taoMuiTen(0xc77dff, 0.028);
  const muiI = [taoMuiTen(0xffe14d, 0.026), taoMuiTen(0xffe14d, 0.026)];
  const muiF = [taoMuiTen(0x4dff88, 0.03), taoMuiTen(0x4dff88, 0.03)];
  group.add(muiN.g, ...muiI.map((m) => m.g), ...muiF.map((m) => m.g));
  const nhanN = taoNhan('n', { mau: '#d9a8ff', co: 0.24 });
  const nhanI = [taoNhan('I', { mau: '#ffe14d', co: 0.22 }), taoNhan('I', { mau: '#ffe14d', co: 0.22 })];
  const nhanF = [taoNhan('F', { mau: '#4dff88', co: 0.24 }), taoNhan('F', { mau: '#4dff88', co: 0.24 })];
  group.add(nhanN, ...nhanI, ...nhanF);

  // Đồ thị Φ(t), e(t) vẽ trên canvas, hiện dạng bảng nổi phía trên
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const texDoThi = new THREE.CanvasTexture(cv);
  texDoThi.colorSpace = THREE.SRGBColorSpace;
  DS_TEXTURE_CHU.push(texDoThi);
  const bang = new THREE.Sprite(new THREE.SpriteMaterial({ map: texDoThi, depthTest: false, transparent: true }));
  bang.scale.set(2.3, 1.15, 1);
  bang.position.set(0, 1.95, 0);
  bang.renderOrder = 20;
  group.add(bang);

  const veDoThi = (th) => {
    const W = 512;
    const H = 256;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(6, 20, 36, 0.78)';
    ctx.strokeStyle = 'rgba(110, 200, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4, 4, W - 8, H - 8, 16);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 24px system-ui, "Segoe UI", sans-serif';
    ctx.fillStyle = '#5fe0ff';
    ctx.fillText('Φ = BS·cos ωt', 20, 38);
    ctx.fillStyle = '#ffe14d';
    ctx.fillText('e = ωBS·sin ωt', 270, 38);
    const x0 = 24;
    const x1 = W - 24;
    const y0 = 148;
    const A = 66;
    ctx.strokeStyle = 'rgba(191, 233, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0);
    ctx.stroke();
    const N = 220;
    const ve = (f, mau) => {
      ctx.strokeStyle = mau;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const thi = th - 4 * Math.PI + (4 * Math.PI * i) / N;
        const x = x0 + ((x1 - x0) * i) / N;
        const y = y0 - A * f(thi);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = mau;
      ctx.beginPath();
      ctx.arc(x1, y0 - A * f(th), 8, 0, Math.PI * 2);
      ctx.fill();
    };
    ve(Math.cos, '#5fe0ff');
    ve(Math.sin, '#ffe14d');
    ctx.font = '20px system-ui, "Segoe UI", sans-serif';
    ctx.fillStyle = '#bfe9ff';
    const doDeg = Math.round(((th * 180) / Math.PI) % 360);
    ctx.fillText(`ωt = ${doDeg}°`, 20, H - 18);
    texDoThi.needsUpdate = true;
  };

  let theta = 0;
  let tTruoc = null;
  let dung = false;
  let lanVeDoThi = -1;

  return {
    ten: 'Máy phát điện xoay chiều',
    moTa: 'Khung dây quay đều giữa hai cực nam châm. Từ thông Φ qua khung biến thiên nên sinh ra suất điện động cảm ứng e hình sin, làm đèn sáng lên rồi tối đi. Tách ra: kéo nam châm và bộ vành khuyên ra để nhìn rõ.',
    group,
    parts,
    capNhat(t, e) {
      const dt = tTruoc == null ? 0 : t - tTruoc;
      tTruoc = t;
      if (!dung) theta += OMEGA * dt;
      cuon.rotation.y = theta;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);

      // Mũi tên đường sức chạy từ N sang S
      for (const c of muiChay) {
        const { y, z, pha } = c.userData;
        c.position.set(-1.25 + ((pha + t * 0.25) % 1) * 2.5, y, z);
      }
      datDoMo(truongB, 1 - 0.6 * e);

      // Pháp tuyến n của khung
      const n = V(cos, 0, -sin);
      muiN.dat(V(0, 0, 0), n, 0.95);
      nhanN.position.copy(n).multiplyScalar(1.12);

      // Hai cạnh thẳng đứng ở z = ±KZ (toạ độ khung) cắt đường sức
      [1, -1].forEach((dau, i) => {
        const canh = V(dau * KZ * sin, 0, dau * KZ * cos);
        const dongI = -dau * sin; // chiều dòng điện dọc theo trục y (định luật Lenz)
        const dai = 0.55 * Math.abs(sin);
        const huongI = V(0, Math.sign(dongI) || 1, 0);
        muiI[i].dat(canh.clone().addScaledVector(huongI, -dai / 2), huongI, dai);
        nhanI[i].position.copy(canh).addScaledVector(huongI, dai / 2 + 0.15).add(V(0.12, 0, 0));
        // Lực từ F = I·L × B, luôn vuông góc với B và với dây, chống lại chuyển động
        const huongF = V(0, 0, dau * sin >= 0 ? 1 : -1);
        const daiF = 0.6 * Math.abs(sin);
        muiF[i].dat(canh, huongF, daiF);
        nhanF[i].position.copy(canh).addScaledVector(huongF, daiF + 0.15);
        datDoMo(nhanI[i], dai > 0.08 ? 1 : 0);
        datDoMo(nhanF[i], daiF > 0.08 ? 1 : 0);
      });

      // Đèn sáng theo |e|
      den.material.emissiveIntensity = 0.1 + 1.6 * Math.abs(sin);

      // Vẽ lại đồ thị ~30 lần/giây
      if (t - lanVeDoThi > 1 / 30) {
        lanVeDoThi = t;
        veDoThi(theta);
      }
    },
    chuThich() {
      const s = Math.sin(theta);
      const c = Math.cos(theta);
      let ghiChu = '';
      if (Math.abs(s) < 0.1) ghiChu = ' → Mặt khung ⊥ B: Φ cực đại, e = 0, đèn tắt.';
      else if (Math.abs(c) < 0.1) ghiChu = ' → Mặt khung ∥ B: Φ = 0, e cực đại, đèn sáng nhất.';
      return `Φ = ${c.toFixed(2)}·BS · e = ${s.toFixed(2)}·ωBS${ghiChu}${dung ? ' (Đang dừng – Space để chạy)' : ' (Space để dừng)'}`;
    },
    phim(code) {
      if (code !== 'Space') return null;
      dung = !dung;
      return dung ? 'Dừng khung dây' : 'Khung dây quay tiếp';
    },
  };
}

// ---------- 8. Linh vật (ảnh động 2D) ----------
// Sprite sheet linh-vat.png: 26 khung, lưới 6 × 5, nền trong suốt. Nhân vật tự xoay một vòng.
function linhVat() {
  const group = new THREE.Group();
  const COT = 6, HANG = 5, SO = 26, FPS = 10;
  const tex = new THREE.TextureLoader().load('linh-vat.png');
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(1 / COT, 1 / HANG);
  const cao = 2.5;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(cao * 320 / 344, cao),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  );
  group.add(mesh);
  return {
    ten: 'Linh vật',
    moTa: 'Nhân vật hoạt hình tự xoay một vòng, lơ lửng trong hộp. Tách ra: phóng to.',
    group,
    parts: [],
    capNhat(t, e) {
      const k = Math.floor(t * FPS) % SO;
      tex.offset.set((k % COT) / COT, 1 - (Math.floor(k / COT) + 1) / HANG);
      mesh.position.y = Math.sin(t * 2) * 0.06;
      mesh.scale.setScalar(1 + 0.4 * e);
    },
  };
}

export function taoDanhSachVatThe() {
  return [heMatTroi(), dna(), nuiLua(), nguyenTu(), hinhLapPhuong(), mayPhatDien(), traiTim(), linhVat()];
}
