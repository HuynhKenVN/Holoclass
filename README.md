# HoloClass – hướng dẫn chạy demo

## Chạy
1. Mở terminal trong thư mục `Code`, chạy:
   ```
   python -m http.server 8000 --directory holoclass
   ```
2. Mở Chrome hoặc Edge, vào `http://localhost:8000`, bấm **Cho phép** camera.
3. Cần có internet (tải Three.js và mô hình nhận tay từ CDN).

## Cử chỉ
| Cử chỉ | Tác dụng |
|---|---|
| Chụm ngón cái + ngón trỏ, rồi kéo tay | Xoay vật thể |
| Bàn tay mở, vẫy nhanh sang trái / phải | Vật thể sau / trước |
| Hai tay mở, kéo xa nhau / chụm lại | Tách rời / thu lại (tim: các lớp đang bật dàn thành hàng ngang) |
| Quả tim: giơ 1–4 ngón (gập ngón cái), giữ yên ~0,7 giây | Bật/tắt lớp số đó; hạ tay rồi giơ lại để đổi tiếp |
| Hai tay cùng chụm ngón cái + trỏ, kéo xa / lại gần | Phóng to / thu nhỏ |
| Nắm tay giữ nửa giây | Thu lại hoàn toàn |
| Không có tay 3 giây | Vật thể tự xoay chậm |

Mẹo: ngồi cách webcam khoảng 50–80 cm, đủ sáng, tay nằm gọn trong khung camera nhỏ góc phải.

## Phím tắt (dự phòng nếu camera trục trặc)
- `← → ↑ ↓` xoay · `A` / `D` đổi vật · `W` / `S` tách / thu · `R` đặt lại
- `Z` / `X` hoặc lăn chuột: phóng to / thu nhỏ
- Quả tim: `1`–`4` bật/tắt màng ngoài tim, mạch vành, cơ tim, mạch máu lớn
- Máy phát điện: `Space` dừng / cho quay tiếp khung dây (dừng ở góc cần giảng)

## Các vật thể
1. Hệ Mặt Trời · 2. DNA · 3. Núi lửa · 4. Nguyên tử Carbon
5. Dây quấn hình lập phương (Toán 12): lập phương cạnh 10, dây áp sát mặt nối A với C', tách ra = trải mặt BCC'B' phẳng, dây thành đường thẳng 10√5 ≈ 22,4
6. Máy phát điện xoay chiều (Vật lí 12): khung dây, đường sức B, vectơ n, I, F, đồ thị Φ và e
7. Quả tim đang đập: bật/tắt lớp bất kỳ (1 màng ngoài tim, 2 mạch vành, 3 cơ tim, 4 mạch máu lớn), lõi 4 buồng tim, van, dòng máu xanh/đỏ
8. Linh vật: nhân vật hoạt hình 2D (sprite sheet `linh-vat.png`, 26 khung) tự xoay một vòng, tách ra = phóng to
- `M` lật gương trái–phải · `N` xoay 180°
- `H` hoặc nút **Ẩn giao diện** (giữa mép trên) ẩn hết chữ, chỉ còn nền đen + vật thể; chạm lại chỗ đó để hiện · `F` toàn màn hình

## Dùng với hộp Pepper's Ghost
- Úp iPad lên cửa sổ nắp hộp, màn hình hướng xuống tấm hắt 45°. Vật thể hiện ở giữa màn hình.
- Bấm `H` (hoặc nút **Ẩn giao diện**) và `F` để chỉ còn nền đen và vật thể.
- Nếu ảnh trong tấm hắt bị ngược trái phải, bấm `M`; nếu bị lộn ngược, bấm `N`. Phóng to / thu nhỏ bằng `Z` / `X`.

## Dùng camera điện thoại điều khiển iPad (hộp một mặt)
Điện thoại nhận cử chỉ bằng camera sau, chỉ gửi lệnh sang iPad (không gửi hình), qua WebRTC/PeerJS. Cả hai máy cần internet.
1. Trang phải mở bằng **https** (điện thoại chỉ cho dùng camera trên trang https). Thử ở nhà không cần đưa lên mạng: bấm đúp `chay-https.bat` (hoặc `python chay-https.py`), laptop và điện thoại chung Wi-Fi, laptop mở `https://localhost:8443/index.html?dt`, điện thoại mở địa chỉ `https://<IP laptop>:8443/dieu-khien.html` mà cửa sổ in ra. Chứng chỉ tự ký nên trình duyệt báo "không riêng tư": bấm Nâng cao → Tiếp tục. Windows hỏi tường lửa thì cho phép Python ở mạng Riêng tư.
2. iPad: mở `index.html?dt` (hoặc bấm nút **📱 Dùng camera điện thoại**). Góc phải dưới hiện mã 4 số; mã giữ nguyên cho lần sau.
3. Điện thoại: mở `dieu-khien.html`, nhập mã, bấm **Kết nối**, cho phép camera. Có thể mở thẳng `dieu-khien.html?ma=1234`.
4. Trên điện thoại bấm **Lật gương** / **Xoay 180°** cho tới khi hình trong tấm hắt đúng chiều, **Ẩn / hiện chữ** để chỉ còn vật thể.
5. Trên iPad chạm hai lần vào màn hình để vào toàn màn hình (làm trước khi úp iPad lên nắp hộp).
- Nếu Wi-Fi trường chặn kết nối: điện thoại bật 4G phát Wi-Fi, iPad bắt vào.
- Các nút trên điện thoại vẫn dùng được khi camera không nhận được tay.

## Chỉnh độ nhạy
Các ngưỡng nằm ở đầu file `cu-chi.js` (biến `NGUONG`), có ghi chú từng dòng.
