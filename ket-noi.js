// Kết nối điện thoại ↔ iPad bằng WebRTC (thư viện PeerJS).
// Chỉ gửi lệnh cử chỉ dạng chữ (vài chục byte), không gửi hình camera.
// Máy chủ miễn phí của PeerJS chỉ giúp hai máy tìm thấy nhau; sau đó dữ liệu đi thẳng giữa hai máy.

const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const TIEN_TO = 'holoclass-apex-';
const LUU_MA = 'holoclass-ma-ghep';

function taiPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, loi) => {
    const s = document.createElement('script');
    s.src = PEERJS;
    s.onload = ok;
    s.onerror = () => loi(new Error('Không tải được PeerJS (cần internet)'));
    document.head.appendChild(s);
  });
}

const maNgauNhien = () => String(Math.floor(1000 + Math.random() * 9000));
const docMa = () => {
  try { return localStorage.getItem(LUU_MA); } catch { return null; }
};
const ghiMa = (ma) => {
  try { localStorage.setItem(LUU_MA, ma); } catch {}
};

// Phía iPad: mở "cổng" có mã 4 số, chờ điện thoại nối vào.
// khiCoLenh(obj) nhận từng lệnh; khiDoiTrangThai('dang-mo' | 'cho' | 'noi' | 'loi', ma, chiTiet)
export async function moCongNhan({ khiCoLenh, khiDoiTrangThai, khiCoMayMoi }) {
  await taiPeer();
  let ma = docMa() || maNgauNhien();
  let peer;
  const dsNoi = new Set();

  const bao = (tt, chiTiet) => khiDoiTrangThai(dsNoi.size && tt === 'cho' ? 'noi' : tt, ma, chiTiet);

  function mo() {
    bao('dang-mo');
    peer = new window.Peer(TIEN_TO + ma);
    peer.on('open', () => {
      ghiMa(ma);
      bao('cho');
    });
    peer.on('connection', (conn) => {
      conn.on('open', () => {
        dsNoi.add(conn);
        bao('noi');
        khiCoMayMoi?.(conn);
      });
      conn.on('data', (d) => khiCoLenh(d));
      const mat = () => {
        dsNoi.delete(conn);
        bao('cho');
      };
      conn.on('close', mat);
      conn.on('error', mat);
    });
    peer.on('disconnected', () => {
      if (!peer.destroyed) peer.reconnect();
    });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id') {
        // Mã đang bị máy khác dùng → đổi mã mới
        peer.destroy();
        ma = maNgauNhien();
        mo();
      } else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        bao('loi', 'Mất mạng, đang thử lại…');
        peer.destroy();
        setTimeout(mo, 3000);
      } else {
        console.warn('PeerJS:', e.type, e);
      }
    });
  }
  mo();

  return {
    gui(obj, chiMay) {
      for (const c of chiMay ? [chiMay] : dsNoi) if (c.open) c.send(obj);
    },
    doiMa() {
      ma = maNgauNhien();
      peer.destroy();
      dsNoi.clear();
      mo();
    },
  };
}

// Phía điện thoại: nối tới iPad có mã 4 số, tự nối lại nếu rớt.
// khiDoiTrangThai('dang-noi' | 'noi' | 'mat', chiTiet)
export async function ketNoiToi(ma, { khiCoLenh, khiDoiTrangThai }) {
  await taiPeer();
  let peer = null;
  let conn = null;
  let daDong = false;
  let henLai = 0;

  function thuLai(chiTiet) {
    if (daDong) return;
    khiDoiTrangThai('mat', chiTiet);
    clearTimeout(henLai);
    henLai = setTimeout(noi, 2000);
  }

  function noi() {
    if (daDong) return;
    khiDoiTrangThai('dang-noi');
    if (!peer || peer.destroyed) {
      peer = new window.Peer();
      peer.on('open', moKenh);
      peer.on('disconnected', () => {
        if (!peer.destroyed) peer.reconnect();
      });
      peer.on('error', (e) => {
        if (e.type === 'peer-unavailable') thuLai(`Không thấy iPad có mã ${ma}. Kiểm tra mã trên iPad.`);
        else {
          peer.destroy();
          thuLai('Lỗi mạng, đang thử lại…');
        }
      });
    } else if (peer.open) {
      moKenh();
    }
  }

  function moKenh() {
    conn = peer.connect(TIEN_TO + ma, { serialization: 'json', reliable: true });
    conn.on('open', () => khiDoiTrangThai('noi'));
    conn.on('data', (d) => khiCoLenh?.(d));
    conn.on('close', () => thuLai('Mất kết nối với iPad, đang nối lại…'));
  }

  noi();

  return {
    gui(obj) {
      if (conn?.open) conn.send(obj);
    },
    dong() {
      daDong = true;
      clearTimeout(henLai);
      peer?.destroy();
    },
  };
}
