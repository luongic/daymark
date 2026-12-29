# DayMark

Lịch tháng bằng tiếng Việt để đánh dấu nhiều ngày theo màu và đọc ghi chú ngay trên lịch. DayMark chạy bằng HTML, CSS và JavaScript thuần. Toàn bộ hình ảnh và phông chữ đi kèm mã nguồn.

## Chạy trên máy

Giải nén, mở thư mục `daymark` trong Terminal và chạy lệnh sau nếu máy đã có Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Mở [DayMark trên máy](http://127.0.0.1:8000/) và nhấn `Ctrl+C` trong Terminal khi muốn dừng. Bạn cũng có thể dùng máy chủ tĩnh khác với thư mục gốc chứa `index.html`. Dự án không cần cài thư viện hay chạy lệnh build.

## Sử dụng

- Bấm một ngày để đánh dấu xanh dương. Bấm lại để bỏ dấu.
- Bấm **Thêm màu** để chọn một màu gợi ý hoặc nhập mã HEX. Từ hai màu, bảng màu sẽ hiện. Bấm lại vào màu đang chọn để sửa nhãn, kể cả **Xanh dương**. Riêng màu này chỉ đổi được tên.
- Để thêm nhãn thứ hai cho cùng một ngày, chọn màu khác rồi bấm vào ngày đó. Mỗi ngày chỉ được tính một lần.
- Nhấp chuột phải hoặc nhấn giữ một ngày để viết ghi chú. Bấm bong bóng để đọc và sửa. **Ẩn ghi chú** giúp chọn các ngày nằm dưới bong bóng.
- Trên điện thoại, bong bóng được ẩn sẵn và ngày có ghi chú hiện một biểu tượng nhỏ. Chạm biểu tượng hoặc nhấn giữ ngày để đọc và sửa, hoặc bấm **Hiện ghi chú** để xem mọi bong bóng.
- Nội dung đang viết hoặc đang sửa được giữ làm bản nháp khi đóng hộp thoại hay tải lại trang. Mở lại ngày đó để viết tiếp, hoặc bấm **Hủy sửa** để bỏ phần đang sửa.
- **Xóa dấu** áp dụng cho tháng đang xem và giữ nguyên ghi chú. Bấm **Hoàn tác** trong 7 giây để khôi phục các dấu vừa xóa. Bạn vẫn hoàn tác được sau khi chuyển tháng, và lịch sẽ quay về tháng vừa khôi phục. Đánh dấu một ngày hoặc xóa một màu trong lúc chờ sẽ kết thúc lượt hoàn tác.
- Khi đang chọn một ngày bằng bàn phím, dùng các phím mũi tên để di chuyển, phím cách để đánh dấu và `Shift+F10` để ghi chú.

## Đưa lên Git

Tạo một kho Git trống tên `daymark` trên dịch vụ bạn dùng. Trong thư mục chứa `index.html`, chạy các lệnh sau để tạo commit đầu tiên.

```sh
git init -b main
git add .
git commit -m "Initial commit: DayMark"
```

Thay `YOUR_USERNAME` bằng tên tài khoản GitHub hoặc dùng URL của kho Git đã tạo.

```sh
git remote add origin https://github.com/YOUR_USERNAME/daymark.git
git push -u origin main
```

Để chạy trên GitHub Pages, chọn nhánh `main` và thư mục `/ (root)` làm nguồn xuất bản. Các tài nguyên dùng đường dẫn tương đối nên chạy được bên dưới đường dẫn `/daymark/`.

## Dữ liệu cá nhân

DayMark lưu dấu ngày, nhãn màu và ghi chú trong `localStorage` của trình duyệt. Các dữ liệu này nằm ngoài kho Git. Khi đổi tên miền, cổng hoặc trình duyệt, lịch ở địa chỉ mới sẽ có vùng lưu trữ riêng. Xóa dữ liệu trang web có thể làm mất các ghi chú đã lưu.

Bản nháp ghi chú nằm trong `sessionStorage` với khóa `dau-ngay:drafts:v1`. Mỗi tab có bản nháp riêng và bản nháp mất khi đóng tab.

Nếu dữ liệu lịch bị hỏng và không đọc được, DayMark mở lịch trống kèm cảnh báo. Trước lần lưu tiếp theo, chuỗi gốc được chép sang khóa `dau-ngay:backup:<thời điểm>` trong `localStorage`. Nếu không tạo được bản sao, dữ liệu gốc được giữ nguyên và thay đổi mới không được lưu. DayMark không tự khôi phục hay tự xóa bản sao này. Bạn có thể xem nó trong công cụ dành cho nhà phát triển của trình duyệt, ở phần Local Storage.

Mã nguồn giữ các khóa `dau-ngay:calendar:v2` và `dau-ngay:marks:v1` để đọc được dữ liệu từ phiên bản Dấu Ngày trên cùng địa chỉ. Nhiều bản chạy chung một tên miền, giao thức và cổng sẽ dùng chung các khóa này.

## Tệp chính

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Giao diện, hộp thoại và các biểu tượng tương tác |
| `calendar.js` | Lịch, đánh dấu, nhãn màu, ghi chú và lưu trữ |
| `calendar.css` | Bố cục lịch, ngày và kiểu chữ |
| `tools.css` | Bảng màu, hộp thoại và bong bóng nổi |
| `meadow.webp` | Ảnh nền |
| `icon.svg` | Biểu tượng tab trình duyệt |
| `fonts/` | Nunito Regular và Bold, kèm [giấy phép SIL Open Font License 1.1](fonts/OFL.txt) |
