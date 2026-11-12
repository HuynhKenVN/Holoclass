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
5. Hình chóp S.ABCD (Toán 12): góc giữa SC và đáy = 45°, tách ra = hình khai triển
6. Quả tim đang đập: bật/tắt lớp bất kỳ (1 màng ngoài tim, 2 mạch vành, 3 cơ tim, 4 mạch máu lớn), lõi 4 buồng tim, van, dòng máu xanh/đỏ
7. Máy phát điện xoay chiều (Vật lí 12): khung dây, đường sức B, vectơ n, I, F, đồ thị Φ và e
- `V` đổi 4 góc nhìn ↔ 1 góc nhìn (dùng 1 góc khi chiếu lên máy chiếu)
- `M` bật/tắt lật gương · `+` / `−` cỡ ô hình · `[` / `]` khoảng cách tới tâm
- `H` ẩn chữ hướng dẫn · `F` toàn màn hình

## Dùng với hộp Pepper's Ghost
- Chế độ **4 góc nhìn**: ô dưới = mặt trước, ô phải = mặt phải, ô trên = mặt sau, ô trái = mặt trái. Đứng phía nào cũng thấy đúng mặt đó.
- Đặt đỉnh nhọn kim tự tháp vào giữa màn hình. Bấm `H` và `F` để chỉ còn nền đen và vật thể.
- Chỉnh `+/−` và `[ ]` cho mỗi ô nằm vừa trên một tấm nhựa.
- Nếu ảnh trong tấm nhựa bị ngược trái phải, bấm `M`.

## Chỉnh độ nhạy
Các ngưỡng nằm ở đầu file `cu-chi.js` (biến `NGUONG`), có ghi chú từng dòng.
