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

// ------------------------------------------------------------ kho tài liệu (mở file PDF)
const kho = document.getElementById('kho');
TAI_LIEU.forEach((tl) => {
  const a = document.createElement('a');
  a.className = 'tep' + (tl.loai === 'Hợp đồng' ? ' noi-bat' : '');
  a.href = tl.file;
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<span class="bieu-tuong" aria-hidden="true">PDF</span>' +
    '<span class="tep-chu"><span class="loai"></span><b></b><span class="ngay"></span></span>' +
    '<span class="mo-tep">Mở ↗</span>';
  a.querySelector('.loai').textContent = tl.loai;
  a.querySelector('b').textContent = tl.ten;
  a.querySelector('.ngay').textContent = tl.ngay ? 'Họp ngày ' + tl.ngay : 'Ký khi lập nhóm';
  kho.append(a);
});

// ------------------------------------------------------------ biểu đồ Gantt (dữ liệu GANTT trong nhom-du-lieu.js)
(function veGantt() {
  const khung = document.getElementById('gantt');
  if (!khung || typeof GANTT === 'undefined') return;
  const SO_NGAY = 49; // 16/10 → 03/12/2026
  const ngay = (md) => { const [t, n] = md.split('-').map(Number); return t === 10 ? n - 16 : t === 11 ? 15 + n : 45 + n; };
  const docNgay = (md) => { const [t, n] = md.split('-'); return n + '/' + t; };
  const nguoi = (x) => (x === '*' ? 'Cả nhóm' : x);
  const tao = (the, lop, chu) => { const e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; };

  // gom việc theo giai đoạn và theo nhóm việc (4.3, 4.4…)
  const cha = (w) => (w.split('.').length === 3 ? w.split('.').slice(0, 2).join('.') : w.split('.')[0]);
  const khoang = (ds) => [ds.reduce((m, v) => (ngay(v[3]) < ngay(m) ? v[3] : m), ds[0][3]), ds.reduce((m, v) => (ngay(v[4]) > ngay(m) ? v[4] : m), ds[0][4])];
  const dong = [];
  ['1', '2', '3', '4'].forEach((gd) => {
    const viec = GANTT.filter((v) => v[0].split('.')[0] === gd);
    dong.push({loai: 'gd', wbs: gd, ten: GANTT_GIAI_DOAN[gd], gd, tu: khoang(viec)[0], den: khoang(viec)[1], nguoi: ''});
    const daCo = new Set();
    viec.forEach((v) => {
      const c = cha(v[0]);
      if (c !== gd && !daCo.has(c)) {
        daCo.add(c);
        const con = viec.filter((x) => cha(x[0]) === c);
        dong.push({loai: 'nhom', wbs: c, ten: GANTT_GIAI_DOAN[c], gd, tu: khoang(con)[0], den: khoang(con)[1], nguoi: con.length + ' việc'});
      }
      dong.push({loai: c === gd ? 'viec' : 'con', wbs: v[0], ten: v[1], gd, cha: c, tu: v[3], den: v[4], nguoi: nguoi(v[2])});
    });
  });

  const tom = tao('div', 'g-tom');
  [['4', 'giai đoạn'], [String(GANTT.length), 'việc'], ['49', 'ngày'], ['100%', 'hoàn thành']].forEach(([so, chu]) => {
    const o = tao('div'); o.append(tao('b', '', so), tao('span', '', chu)); tom.append(o);
  });

  const bang = tao('div', 'g-bang');
  const dau = tao('div', 'g-dong g-dau');
  dau.append(tao('span', 'g-wbs', 'WBS'), tao('span', 'g-ten', 'Công việc'), tao('span', 'g-nguoi', 'Người làm'), tao('span', 'g-pt', '%'));
  const truc = tao('div', 'g-truc g-thang');
  [['Tháng 10', 16], ['Tháng 11', 30], ['12', 3]].forEach(([t, n]) => { const o = tao('span', '', t); o.style.flex = n; truc.append(o); });
  const tuan = tao('div', 'g-tuan');
  ['16/10', '23/10', '30/10', '06/11', '13/11', '20/11', '27/11'].forEach((t) => tuan.append(tao('span', '', t)));
  const oTruc = tao('div', 'g-o-truc'); oTruc.append(truc, tuan);
  dau.append(oTruc);
  bang.append(dau);

  dong.forEach((d) => {
    const h = tao('div', 'g-dong ' + d.loai + ' gd' + d.gd);
    if (d.loai === 'con') { h.dataset.cha = d.cha; h.hidden = true; }
    const ten = tao('span', 'g-ten');
    if (d.loai === 'nhom') {
      const nut = tao('button', 'g-mo', d.ten);
      nut.type = 'button';
      nut.setAttribute('aria-expanded', 'false');
      nut.addEventListener('click', () => {
        const mo = nut.getAttribute('aria-expanded') !== 'true';
        nut.setAttribute('aria-expanded', String(mo));
        bang.querySelectorAll('[data-cha="' + d.wbs + '"]').forEach((x) => { x.hidden = !mo; });
      });
      ten.append(nut);
    } else ten.textContent = d.ten;
    const moc = d.tu === d.den && d.loai !== 'gd';
    const o = tao('div', 'g-o');
    const thanh = tao('span', moc ? 'g-moc' : 'g-thanh');
    const a = ngay(d.tu), b = ngay(d.den) + 1;
    thanh.style.left = (moc ? (a + 0.5) : a) / SO_NGAY * 100 + '%';
    if (!moc) thanh.style.width = (b - a) / SO_NGAY * 100 + '%';
    thanh.title = d.wbs + ' · ' + docNgay(d.tu) + (d.tu === d.den ? '' : ' – ' + docNgay(d.den));
    o.append(thanh);
    h.append(tao('span', 'g-wbs', d.wbs), ten, tao('span', 'g-nguoi', d.nguoi), tao('span', 'g-pt', '100%'), o);
    bang.append(h);
  });

  const cuon = tao('div', 'g-cuon');
  cuon.append(bang);
  const chuGiai = tao('p', 'g-chu-giai', 'Thanh màu: thời gian làm từng việc · hình thoi: mốc báo cáo · kẻ dọc: mỗi tuần, bắt đầu thứ Sáu.');
  khung.append(tom, cuon, chuGiai);
})();

// ------------------------------------------------------------ chuyển động
const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

// đánh dấu các khối hiện dần khi cuộn tới; phần tử cùng nhóm hiện so le
const nhom = [
  '.mo-dau-chu > *', '.mo-dau-anh',
  '.khoi > .nhan', '.khoi > h2', '.khoi > .dan',
  '.y-chinh > article', '.cau-tao > *', '.khung-video', '.the-nhom > .the', '.anh-ca-nhom', '.chu-thich',
  '.thong-tin > *', '.g-tom > div', '.g-cuon', '.hoat-dong > article', '.quy-tac > article', '.tieu-de-phu', '.giao-tiep > li', '.thuong-phat > article', '.kho > .tep',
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
