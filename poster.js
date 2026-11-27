// Vẽ các vật thể 3D thật của HoloClass thành ảnh để đặt lên poster.
import * as THREE from 'three';
import { taoDanhSachVatThe, latNhan } from './vat-the.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);

function chup(v, { kich = 1000, t = 2, e = 0, xoayX = 0.15, xoayY = -0.45, cao = 0.35, kc = 8.6, truoc } = {}) {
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

  // Chạy mô phỏng vài chục bước để trạng thái (mờ dần, góc quay…) ổn định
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

const ds = taoDanhSachVatThe();
const [matTroi, dna, nuiLua, nguyenTu, hinhChop, tim, mayPhat] = ds;

// Hình chính: quả tim đã bỏ màng ngoài, lộ mạch vành trên cơ tim
const anhHero = chup(tim, { kich: 1600, t: 0.3, xoayX: 0.05, xoayY: -0.35, kc: 7.4, truoc: (v) => v.phim('Digit1') });
document.getElementById('anh-hero').src = anhHero;
document.getElementById('anh-so-do')?.setAttribute('href', anhHero);

const anh = {
  0: chup(matTroi, { t: 4, xoayX: 0.35 }),
  1: chup(dna, { e: 0.35, xoayY: 0.2 }),
  2: chup(nuiLua, { t: 3, e: 0.45, xoayY: -0.5 }),
  3: chup(nguyenTu, { t: 1.3, e: 0.25 }),
  4: chup(hinhChop, { xoayY: -0.55, xoayX: 0.1 }),
  // Quả tim trong thư viện: tắt màng ngoài, mạch vành, cơ tim → thấy buồng tim, van, mạch máu
  5: chup(tim, { t: 0.5, xoayY: -0.3, truoc: (v) => { v.phim('Digit2'); v.phim('Digit3'); } }),
  6: chup(mayPhat, { t: 0.65, xoayY: -0.35, xoayX: 0.12, kc: 9.2 }),
};
for (const img of document.querySelectorAll('[data-vat]')) img.src = anh[img.dataset.vat];

document.fonts.ready.then(() => {
  document.body.dataset.xong = '1';
});
