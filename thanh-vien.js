// Trang chi tiết một thành viên: thanh-vien.html?id=tuan-anh (id lấy trong nhom-du-lieu.js)
const id = new URLSearchParams(location.search).get('id');
let so = THANH_VIEN.findIndex((tv) => tv.id === id);
if (so < 0) so = 0;
const tv = THANH_VIEN[so];
const $ = (x) => document.getElementById(x);

document.title = tv.hoTen + ' · Nhóm 3';

// tên các thành viên trên thanh đầu trang
THANH_VIEN.forEach((t) => {
  const a = document.createElement('a');
  a.href = 'thanh-vien.html?id=' + t.id;
  a.textContent = t.ten;
  if (t === tv) { a.classList.add('dang'); a.setAttribute('aria-current', 'page'); }
  $('ds-ten').append(a);
});

// hồ sơ
const anh = $('anh');
anh.alt = 'Ảnh ' + tv.hoTen;
$('khung-anh').dataset.chu = tv.ten.split(/\s+/).map((t) => t[0]).join('').slice(-2).toUpperCase();
anh.onload = () => $('khung-anh').classList.remove('trong');
anh.onerror = () => anh.remove();
anh.src = tv.anh;

$('thu-tu').textContent = `Thành viên ${so + 1}/${THANH_VIEN.length}`;
$('ho-ten').textContent = tv.hoTen;
$('mssv').textContent = 'MSSV ' + tv.mssv;
$('vai').textContent = tv.vaiTro;
$('dong-gop').textContent = tv.dongGop;
tv.viec.forEach((v) => { const li = document.createElement('li'); li.textContent = v; $('viec').append(li); });

// năm sinh, tuổi (tính theo năm 2026 của đồ án), email nếu được phép công khai
$('ca-nhan').textContent = `Sinh năm ${tv.namSinh} · ${2026 - tv.namSinh} tuổi`;
if (tv.email) {
  const a = document.createElement('a');
  a.className = 'lien-ket';
  a.href = 'mailto:' + tv.email;
  a.textContent = tv.email;
  $('ca-nhan').append(' · ', a);
}

// số liệu nhanh, đếm từ biên bản
// chỉ tính việc đã đánh giá lúc kết thúc (bỏ các lần đánh giá giữa chừng)
const daDanhGia = tv.giao.filter((g) => g.ketQua && !g.muc.includes('lúc đánh giá'));
const dungHan = daDanhGia.filter((g) => g.muc.startsWith('100'));
[
  ['5/5', 'buổi họp có mặt'],
  [String(tv.giao.length), 'việc được giao'],
  [`${dungHan.length}/${daDanhGia.length}`, 'việc hoàn thành 100%, đúng hạn'],
  [String(tv.sanPham.length), 'sản phẩm tự tay làm'],
].forEach(([so, nhan]) => {
  const d = document.createElement('div');
  const dt = document.createElement('dt'); dt.textContent = nhan;
  const dd = document.createElement('dd'); dd.textContent = so;
  d.append(dd, dt);
  $('so-lieu').append(d);
});

// kỹ năng
tv.kyNang.forEach((k) => { const li = document.createElement('li'); li.textContent = k; $('ky-nang').append(li); });

// sản phẩm tự tay làm
tv.sanPham.forEach((sp, i) => {
  const el = document.createElement(sp.link ? 'a' : 'div');
  el.className = 'sp';
  if (sp.link) { el.href = sp.link; if (!sp.link.startsWith('gioi-thieu')) { el.target = '_blank'; el.rel = 'noopener'; } }
  el.innerHTML = '<span class="so"></span><b></b><span class="mo"></span><span class="mo-sp"></span>';
  el.querySelector('.so').textContent = String(i + 1).padStart(2, '0');
  el.querySelector('b').textContent = sp.ten;
  el.querySelector('.mo').textContent = sp.mo;
  el.querySelector('.mo-sp').textContent = !sp.link ? '' : sp.link.startsWith('index.html') ? 'Mở trên web demo ↗'
    : /\.(png|jpg)$/.test(sp.link) ? 'Xem ảnh ↗' : 'Mở ↗';
  $('san-pham').append(el);
});

// dòng thời gian việc được giao
tv.giao.forEach((g, i) => {
  const li = document.createElement('li');
  const ngay = document.createElement('span');
  ngay.className = 'moc';
  ngay.textContent = g.ngay;

  const noi = document.createElement('div');
  noi.className = 'noi-dung';
  const viec = document.createElement('p');
  viec.className = 'giao';
  viec.textContent = g.viec;
  const han = document.createElement('p');
  han.className = 'han';
  han.textContent = `Giao ${g.ngay} · hạn ${g.han}`;
  noi.append(han, viec);

  const kq = document.createElement('div');
  if (g.ketQua) {
    kq.className = 'ket-qua';
    const p = document.createElement('p');
    p.textContent = g.ketQua;
    const muc = document.createElement('span');
    muc.className = 'muc' + (g.muc.startsWith('100') ? '' : ' chua-du');
    muc.textContent = (g.muc.includes('lúc đánh giá') ? 'Đạt ' : 'Hoàn thành ') + g.muc;
    kq.append(muc, p);
  } else {
    kq.className = 'ket-qua trong';
    kq.textContent = i < tv.giao.length - 1 ? 'Làm tiếp và được đánh giá ở buổi họp sau.' : 'Việc của giai đoạn cuối, chưa có biên bản đánh giá.';
  }
  noi.append(kq);
  li.append(ngay, noi);
  $('dong-thoi-gian').append(li);
});

// người trước, người sau
const tao = (t, nhan, lop) => {
  const a = document.createElement('a');
  a.className = 'chuyen-' + lop;
  a.href = 'thanh-vien.html?id=' + t.id;
  a.innerHTML = `<span class="nhan"></span><b></b>`;
  a.querySelector('.nhan').textContent = nhan;
  a.querySelector('b').textContent = t.hoTen;
  return a;
};
const n = THANH_VIEN.length;
$('chuyen').append(
  tao(THANH_VIEN[(so - 1 + n) % n], '← Người trước', 'truoc'),
  tao(THANH_VIEN[(so + 1) % n], 'Người sau →', 'sau'),
);

// hiện dần
const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cacKhoi = [...document.querySelectorAll('.ho-so-anh, .ho-so-chu > *, .so-lieu > div, .ky-nang > li, .san-pham > .sp, .khoi > .nhan, .khoi > h2, .khoi > .dan, .dong-thoi-gian > li, .chuyen > a')];
cacKhoi.forEach((el, i, ds) => {
  el.classList.add('lo');
  const cung = ds.filter((x) => x.parentElement === el.parentElement);
  el.style.setProperty('--i', cung.indexOf(el));
});
// hiện xong thì bỏ lớp 'lo' để hiệu ứng rê chuột không bị trễ hay bị khóa
const donDep = (e) => {
  const el = e.currentTarget;
  if (e.target !== el || e.propertyName !== 'opacity') return;
  el.classList.remove('lo');
  el.style.removeProperty('--i');
  el.removeEventListener('transitionend', donDep);
};
const hien = (el) => { el.addEventListener('transitionend', donDep); el.classList.add('hien'); };
if (itChuyenDong || !('IntersectionObserver' in window)) {
  cacKhoi.forEach(hien);
} else {
  let daChay = false;
  const quan = new IntersectionObserver((muc) => {
    daChay = true;
    muc.forEach((m) => { if (m.isIntersecting) { hien(m.target); quan.unobserve(m.target); } });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.1});
  cacKhoi.forEach((el) => quan.observe(el));
  setTimeout(() => { if (!daChay) cacKhoi.forEach(hien); }, 1500);
}
const dau = document.querySelector('.dau');
addEventListener('scroll', () => dau.classList.toggle('cuon', scrollY > 8), {passive: true});
