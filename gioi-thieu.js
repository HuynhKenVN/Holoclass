// Dữ liệu thành viên và biên bản nằm ở nhom-du-lieu.js.
// Ảnh: đặt file vào anh/thanh-vien/ đúng tên ở trường anh (ảnh dọc, tỉ lệ 4:5, khoảng 800×1000 px).
const chuCai = (ten) => ten.trim().split(/\s+/).map((t) => t[0]).join('').slice(-2).toUpperCase();

function taoThe(tv) {
  const the = document.createElement('a');
  the.className = 'the';
  the.href = 'thanh-vien.html?id=' + tv.id;

  const khung = document.createElement('div');
  khung.className = 'anh';
  khung.dataset.chu = chuCai(tv.ten);
  const img = new Image();
  img.alt = 'Ảnh ' + (tv.hoTen || tv.ten);
  img.loading = 'lazy';
  khung.classList.add('trong'); // hiện chữ cái đầu cho tới khi ảnh tải xong
  img.onload = () => khung.classList.remove('trong');
  img.onerror = () => img.remove();
  img.src = tv.anh;
  khung.append(img);

  const ten = document.createElement('h3');
  ten.textContent = tv.hoTen || tv.ten;

  const phu = document.createElement('p');
  phu.className = 'mssv';
  phu.textContent = tv.mssv ? 'MSSV ' + tv.mssv : '';

  const vai = document.createElement('p');
  vai.className = 'vai' + (tv.vaiTro ? '' : ' cho');
  vai.textContent = tv.vaiTro || 'Vai trò đang cập nhật';

  const ds = document.createElement('ul');
  if (tv.viec.length) {
    tv.viec.forEach((v) => { const li = document.createElement('li'); li.textContent = v; ds.append(li); });
  } else {
    const li = document.createElement('li');
    li.className = 'cho';
    li.textContent = 'Việc đã làm đang cập nhật';
    ds.append(li);
  }

  const xem = document.createElement('span');
  xem.className = 'xem';
  xem.textContent = 'Xem chi tiết';

  the.append(khung, ten, phu, vai, ds, xem);
  return the;
}

const danhSach = document.getElementById('danh-sach');
THANH_VIEN.forEach((tv) => danhSach.append(taoThe(tv)));

// ------------------------------------------------------------ biên bản họp
const taoDs = (mang) => {
  const ul = document.createElement('ul');
  mang.forEach((x) => { const li = document.createElement('li'); li.textContent = x; ul.append(li); });
  return ul;
};
const taoMuc = (tieuDe, noiDung) => {
  const div = document.createElement('div');
  const h = document.createElement('h4');
  h.textContent = tieuDe;
  div.append(h, noiDung);
  return div;
};
const dsBienBan = document.getElementById('ds-bien-ban');
BIEN_BAN.forEach((bb, so) => {
  const ngayNgan = bb.ngay.slice(0, 5);
  const muc = document.createElement('details');
  muc.className = 'buoi';
  const tom = document.createElement('summary');
  tom.innerHTML = `<span class="stt">${String(so + 1).padStart(2, '0')}</span>` +
    `<span class="ngay">${bb.ngay}</span><span class="ten-buoi"></span><span class="mo" aria-hidden="true"></span>`;
  tom.querySelector('.ten-buoi').textContent = bb.ten;

  const than = document.createElement('div');
  than.className = 'than';
  const cot = document.createElement('div');
  cot.className = 'hai-cot';
  cot.append(taoMuc('Mục tiêu', taoDs(bb.mucTieu)), taoMuc('Kết quả', taoDs(bb.ketQua)));
  than.append(cot);
  if (bb.danhGia) {
    const p = document.createElement('p');
    p.className = 'danh-gia';
    const b = document.createElement('b');
    b.textContent = 'Đánh giá việc cũ: ';
    p.append(b, bb.danhGia);
    than.append(p);
  }
  // bảng phân công lấy từ dữ liệu từng thành viên
  const bang = document.createElement('table');
  bang.innerHTML = '<thead><tr><th>Người phụ trách</th><th>Việc được giao</th><th>Hạn</th></tr></thead>';
  const tb = document.createElement('tbody');
  THANH_VIEN.forEach((tv) => {
    const g = tv.giao.find((x) => x.ngay === ngayNgan);
    if (!g) return;
    const tr = document.createElement('tr');
    const a = document.createElement('a');
    a.href = 'thanh-vien.html?id=' + tv.id;
    a.textContent = tv.hoTen;
    const c1 = document.createElement('td'); c1.append(a);
    const c2 = document.createElement('td'); c2.textContent = g.viec;
    const c3 = document.createElement('td'); c3.textContent = g.han;
    tr.append(c1, c2, c3);
    tb.append(tr);
  });
  bang.append(tb);
  const khungBang = document.createElement('div');
  khungBang.className = 'khung-bang';
  khungBang.append(bang);
  than.append(taoMuc('Bảng phân công', khungBang));

  muc.append(tom, than);
  dsBienBan.append(muc);
});

// ------------------------------------------------------------ chuyển động
const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

// đánh dấu các khối hiện dần khi cuộn tới; phần tử cùng nhóm hiện so le
const nhom = [
  '.mo-dau-chu > *', '.mo-dau-anh',
  '.khoi > .nhan', '.khoi > h2', '.khoi > .dan',
  '.y-chinh > article', '.cau-tao > *', '.khung-video', '.the-nhom > .the', '.anh-ca-nhom', '.chu-thich',
  '.thong-tin > *', '.hoat-dong > article', '.quy-tac > article', '.tieu-de-phu', '.giao-tiep > li', '.thuong-phat > article', '.bien-ban > .buoi',
];
nhom.forEach((chon) => {
  document.querySelectorAll(chon).forEach((el, i, ds) => {
    el.classList.add('lo');
    if (ds.length > 1 && el.parentElement === ds[0].parentElement) el.style.setProperty('--i', i);
  });
});

// hiện xong thì bỏ lớp 'lo' để hiệu ứng rê chuột không bị trễ theo độ so le
const donDep = (e) => {
  const el = e.currentTarget;
  if (e.target !== el || e.propertyName !== 'opacity') return;
  el.classList.remove('lo');
  el.style.removeProperty('--i');
  el.removeEventListener('transitionend', donDep);
};
const hienRa = (el) => {
  if (el.tagName !== 'H1') el.addEventListener('transitionend', donDep);
  el.classList.add('hien');
};
if (itChuyenDong || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.lo').forEach(hienRa);
} else {
  let daChay = false;
  const quan = new IntersectionObserver((muc) => {
    daChay = true;
    muc.forEach((m) => { if (m.isIntersecting) { hienRa(m.target); quan.unobserve(m.target); } });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.12});
  document.querySelectorAll('.lo').forEach((el) => quan.observe(el));
  // phòng khi trình duyệt không báo (tab chạy nền...): sau 1,5 s vẫn chưa có gì thì hiện hết
  setTimeout(() => { if (!daChay) document.querySelectorAll('.lo').forEach(hienRa); }, 1500);
}

// thanh trên cùng, vạch tiến độ, mục đang xem
const dau = document.querySelector('.dau');
const vach = document.createElement('div');
vach.className = 'tien-do';
document.body.append(vach);
let choVe = false;
const capNhatCuon = () => {
  choVe = false;
  const y = scrollY;
  dau.classList.toggle('cuon', y > 8);
  const max = document.documentElement.scrollHeight - innerHeight;
  vach.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
};
addEventListener('scroll', () => { if (!choVe) { choVe = true; requestAnimationFrame(capNhatCuon); } }, {passive: true});
capNhatCuon();

const lienKet = [...document.querySelectorAll('.dau nav a')];
if ('IntersectionObserver' in window) {
  const quanMuc = new IntersectionObserver((muc) => {
    muc.forEach((m) => {
      if (!m.isIntersecting) return;
      lienKet.forEach((a) => a.classList.toggle('dang', a.getAttribute('href') === '#' + m.target.id));
    });
  }, {rootMargin: '-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach((s) => quanMuc.observe(s));
}

// ảnh mở đầu nghiêng nhẹ theo chuột (chỉ máy có chuột)
const khungAnh = document.querySelector('.mo-dau-anh');
const anhMoDau = khungAnh && khungAnh.querySelector('img');
if (anhMoDau && !itChuyenDong && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let hen = 0;
  khungAnh.addEventListener('pointermove', (e) => {
    const r = khungAnh.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(hen);
    hen = requestAnimationFrame(() => {
      anhMoDau.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) scale(1.02)`;
    });
  });
  khungAnh.addEventListener('pointerleave', () => { cancelAnimationFrame(hen); anhMoDau.style.transform = ''; });
}

// video YouTube: bấm mới tải khung phát (youtube-nocookie), trước đó chỉ là ảnh bìa
document.querySelectorAll('.youtube').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1&rel=0`;
    f.title = 'Video HoloClass';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    a.replaceWith(f);
  });
});
