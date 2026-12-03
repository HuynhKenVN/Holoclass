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
    muc.textContent = 'Hoàn thành ' + g.muc;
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
const cacKhoi = [...document.querySelectorAll('.ho-so-anh, .ho-so-chu > *, .khoi > .nhan, .khoi > h2, .khoi > .dan, .dong-thoi-gian > li, .chuyen > a')];
cacKhoi.forEach((el, i, ds) => {
  el.classList.add('lo');
  const cung = ds.filter((x) => x.parentElement === el.parentElement);
  el.style.setProperty('--i', cung.indexOf(el));
});
const hien = (el) => el.classList.add('hien');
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
