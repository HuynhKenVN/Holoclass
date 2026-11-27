# Chạy web HoloClass bằng https trong mạng Wi-Fi nhà, để điện thoại mở được camera.
# Dùng chứng chỉ tự ký (tạo một lần bằng openssl), nên lần đầu điện thoại sẽ báo
# "kết nối không riêng tư": bấm Nâng cao → Vẫn tiếp tục.
#   python chay-https.py          (cổng 8443)
import http.server
import os
import shutil
import socket
import ssl
import subprocess
import sys

CONG = 8443
THU_MUC = os.path.dirname(os.path.abspath(__file__))
CHUNG_CHI = os.path.join(THU_MUC, '.chung-chi')
CERT = os.path.join(CHUNG_CHI, 'cert.pem')
KEY = os.path.join(CHUNG_CHI, 'key.pem')


def ip_wifi():
    # Mở socket UDP tới một địa chỉ bất kỳ để biết card mạng đang dùng (không gửi gì đi)
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        s.close()


def tim_openssl():
    for p in [shutil.which('openssl'),
              r'C:\Program Files\Git\usr\bin\openssl.exe',
              r'C:\Program Files\Git\mingw64\bin\openssl.exe']:
        if p and os.path.exists(p):
            return p
    return None


def tao_chung_chi(ip):
    # Tạo lại nếu chưa có hoặc IP laptop đã đổi
    danh_dau = os.path.join(CHUNG_CHI, 'ip.txt')
    if os.path.exists(CERT) and os.path.exists(danh_dau) and open(danh_dau).read() == ip:
        return
    openssl = tim_openssl()
    if not openssl:
        sys.exit('Không tìm thấy openssl. Cài Git for Windows (có sẵn openssl) rồi chạy lại.')
    os.makedirs(CHUNG_CHI, exist_ok=True)
    subprocess.run([openssl, 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '365',
                    '-keyout', KEY, '-out', CERT, '-subj', '/CN=HoloClass',
                    '-addext', f'subjectAltName=IP:{ip},IP:127.0.0.1,DNS:localhost'],
                   check=True, capture_output=True)
    open(danh_dau, 'w').write(ip)


def main():
    ip = ip_wifi()
    tao_chung_chi(ip)
    os.chdir(THU_MUC)
    may = http.server.ThreadingHTTPServer(('0.0.0.0', CONG), http.server.SimpleHTTPRequestHandler)
    ngu_canh = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ngu_canh.load_cert_chain(CERT, KEY)
    may.socket = ngu_canh.wrap_socket(may.socket, server_side=True)
    print('HoloClass đang chạy (https). Laptop và điện thoại phải chung một Wi-Fi.', flush=True)
    print(f'  Laptop (màn hình hologram): https://localhost:{CONG}/index.html?dt', flush=True)
    print(f'  Điện thoại (camera):        https://{ip}:{CONG}/dieu-khien.html', flush=True)
    print('Bấm Ctrl+C để dừng.', flush=True)
    try:
        may.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
