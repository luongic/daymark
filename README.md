# DayMark

**Dùng ngay:** [luongic.github.io/daymark](https://luongic.github.io/daymark/)

Lịch tháng có giao diện tiếng Việt, Anh và Hàn để đánh dấu nhiều ngày theo màu và đọc ghi chú ngay trên lịch. DayMark chạy bằng HTML, CSS và JavaScript thuần. Toàn bộ hình ảnh và phông chữ đi kèm mã nguồn.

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
- Nhấp chuột phải hoặc nhấn giữ một ngày để viết ghi chú. Bấm bong bóng để đọc và sửa.
- Bấm **Kiểu ghi chú** ở chân lịch để chọn cách hiện ghi chú. Nút này có khi tháng đang xem có ghi chú, và lựa chọn được nhớ trong trình duyệt.
  - **Đầy đủ**: bong bóng hiện hết nội dung.
  - **Một dòng**: bong bóng nhỏ, nội dung dài được rút gọn.
  - **Dưới ngày**: nhãn nhỏ nằm trong ô của ngày, không che ngày khác. Đây là kiểu mặc định.
  - **Biểu tượng**: ẩn nội dung, chỉ hiện một biểu tượng nhỏ. Chạm biểu tượng hoặc nhấn giữ ngày để đọc và sửa.
- Ở hai kiểu rút gọn, `+1` nghĩa là ngày đó còn một ghi chú nữa. Rê chuột để đọc nhanh, hoặc bấm để mở.
- Nội dung đang viết hoặc đang sửa được giữ làm bản nháp khi đóng hộp thoại hay tải lại trang. Mở lại ngày đó để viết tiếp, hoặc bấm **Hủy sửa** để bỏ phần đang sửa.
- **Xóa dấu** áp dụng cho tháng đang xem và giữ nguyên ghi chú. Bấm **Hoàn tác** trong 7 giây để khôi phục các dấu vừa xóa. Bạn vẫn hoàn tác được sau khi chuyển tháng, và lịch sẽ quay về tháng vừa khôi phục. Đánh dấu một ngày hoặc xóa một màu trong lúc chờ sẽ kết thúc lượt hoàn tác.
- Khi đang chọn một ngày bằng bàn phím, dùng các phím mũi tên để di chuyển, phím cách để đánh dấu và `Shift+F10` để ghi chú.

## Nút tiện ích

Bấm nút **+** ở góc dưới bên phải để mở các tiện ích: ngôn ngữ, lịch âm, ngày đầu tuần, mẫu lịch, nền lịch, ảnh nền và chụp ảnh lịch. Bấm ra ngoài hoặc nhấn `Esc` để đóng.

Chọn **Vi**, **En** hoặc **Ko** để đổi ngôn ngữ. Trang mở bằng tiếng Việt cho đến khi bạn chọn, và lựa chọn được nhớ trong trình duyệt. Ghi chú và tên nhãn bạn tự đặt được giữ nguyên. Người nhận link chia sẻ xem lịch bằng ngôn ngữ họ đã chọn trên máy của họ.

Ở dòng **Đầu tuần**, chọn **CN** hoặc **T2** để tuần bắt đầu từ Chủ nhật hoặc thứ Hai. Mặc định là thứ Hai, và lựa chọn được nhớ trong trình duyệt.

Nút **i** nhỏ ở góc dưới bên trái hiện thông tin nhà phát triển.

## Lịch âm

Mở nút **+** rồi chọn cách hiện lịch âm. Lựa chọn được nhớ trong trình duyệt.

- **Ẩn**: không hiện ngày âm. Đây là lựa chọn mặc định.
- **Mùng 1**: chỉ hiện ở ngày đầu tháng âm, ví dụ `1/12`. Các ngày khác giữ nguyên.
- **Mọi ngày**: hiện ngày âm nhỏ dưới mỗi ngày dương.

Cách đọc ngày âm:

- Mùng 1 và ngày rằm có màu đỏ. Mùng 1 và ngày đầu tháng dương hiện kèm tháng, ví dụ `1/6` là mùng 1 tháng 6. Chữ `N` nghĩa là tháng nhuận. Giao diện tiếng Anh và tiếng Hàn viết tháng trước, và đánh dấu tháng nhuận bằng `L` và `윤`.
- Rê chuột vào một ngày để xem đầy đủ, ví dụ “Âm lịch 1 tháng 1 năm Đinh Mùi”.
- Ngày âm được tính theo múi giờ Việt Nam (UTC+7) cho các năm 1900–2199, nên có thể lệch lịch Trung Quốc. Riêng giao diện tiếng Hàn dùng lịch âm Hàn Quốc (UTC+9), nên một số tháng lệch một ngày so với lịch Việt Nam. Ví dụ, năm 2027 Tết Việt Nam là 6/2 còn Seollal là 7/2. Trước năm 1968, lịch in tại Việt Nam có thể khác một ngày do khi đó dùng múi giờ khác.
- Ảnh chụp có ngày âm khi lịch âm đang bật. Người nhận link chia sẻ tự bật hoặc tắt trên máy của họ.

## Ảnh nền và mẫu lịch

Ba mục này nằm trong nút **+**.

- **Đổi ảnh nền** nhận ảnh từ máy của bạn. Ảnh lớn được thu nhỏ còn tối đa 2.560 px mỗi chiều.
- **Đổi nền lịch** đổi màu của tấm lịch, hoặc đặt một ảnh nằm mờ dưới các ngày. Kéo **Độ đậm của ảnh** để ảnh rõ hơn hay mờ hơn. Có thể dùng cả màu và ảnh cùng lúc. Khi màu nền tối, chữ tự chuyển sang màu sáng.
- **Đổi mẫu lịch** có sáu mẫu, mỗi mẫu có kiểu đánh dấu riêng: Lò xo (khoanh bút), Tối giản (chấm tròn), Vở kẻ (bút dạ quang), Đêm sao (vòng sáng), Pixel (khung vuông) và Ngọt ngào (trái tim).

Mỗi hộp thoại có nút **Về mặc định** để quay lại nền đồng cỏ, tấm lịch ban đầu hoặc mẫu Lò xo.

Ảnh chụp lịch dùng đúng nền và mẫu đang chọn. Link chia sẻ không kèm các lựa chọn này.

## Chia sẻ lịch

Bấm **Chia sẻ**, chọn tháng đang xem hoặc toàn bộ lịch, rồi sao chép link để gửi. Ghi chú được kèm sẵn trong link; hãy tắt **Kèm ghi chú** nếu không muốn người khác đọc.

- Người nhận xem lịch ở chế độ chỉ xem. Lịch của họ giữ nguyên cho đến khi họ bấm **Thêm vào lịch của tôi**, và khi đó dữ liệu được gộp thêm chứ không ghi đè.
- Link là bản chụp tại lúc tạo. Khi lịch thay đổi, hãy gửi link mới.
- Dữ liệu nằm ngay trong link, sau dấu `#`, và không được mã hóa. Trình duyệt không gửi phần này lên máy chủ, nhưng ai có link đều đọc được và link đã gửi không thu hồi được.
- Link dài có thể bị một số ứng dụng cắt mất. DayMark báo khi link vượt 2.000 ký tự.
- Link tạo từ `127.0.0.1` chỉ mở được trên chính máy đó. Hãy tạo link từ trang đã đưa lên web.

## Chụp ảnh lịch

Mở nút **+** rồi bấm **Chụp ảnh lịch** để chép ảnh PNG của lịch vào bộ nhớ tạm, rồi dán vào nơi cần chia sẻ. Ảnh luôn được cắt sát quanh tấm lịch, dù cửa sổ rộng hay hẹp. Ảnh chỉ gồm tên tháng, các ngày, dấu và bong bóng ghi chú đang hiện; thanh màu và các nút được bỏ đi. Khi tháng đó dùng từ hai màu, ảnh có thêm một dòng chú thích màu nhỏ dưới tên tháng. Ảnh có dòng chữ mờ “DayMark by luongic” ở chân ảnh. Hãy chọn kiểu ghi chú **Biểu tượng** trước nếu không muốn chia sẻ nội dung đó. Nếu trình duyệt không cho chép, ảnh được tải xuống thành `daymark.png`.

## Thêm hoặc sửa bản dịch

Tiếng Việt là bản gốc và nằm ngay trong `index.html` và các tệp `.js`. Mỗi dòng trong `i18n.js` gồm câu tiếng Việt, bản tiếng Anh và bản tiếng Hàn. Khi sửa một câu tiếng Việt, hãy sửa cả câu tương ứng trong `i18n.js`, nếu không câu đó sẽ hiện bằng tiếng Việt ở mọi ngôn ngữ.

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

Để chạy trên GitHub Pages, chọn nhánh `main` và thư mục `/ (root)` làm nguồn xuất bản. Các tài nguyên dùng đường dẫn tương đối nên chạy được bên dưới đường dẫn `/daymark/`. Riêng ảnh xem trước cần địa chỉ đầy đủ: nếu bạn đưa trang lên địa chỉ khác, hãy sửa `og:url` và `og:image` trong `index.html`.

## Dữ liệu cá nhân

DayMark lưu dấu ngày, nhãn màu và ghi chú trong `localStorage` của trình duyệt. Các dữ liệu này nằm ngoài kho Git. Khi đổi tên miền, cổng hoặc trình duyệt, lịch ở địa chỉ mới sẽ có vùng lưu trữ riêng. Xóa dữ liệu trang web có thể làm mất các ghi chú đã lưu.

Ảnh nền và ảnh dưới lịch được lưu trong IndexedDB (cơ sở dữ liệu `daymark`) và không được gửi đi đâu. Màu nền lịch và độ đậm của ảnh nằm ở khóa `dau-ngay:sheet:v1` trong `localStorage`. Mẫu lịch và kiểu ghi chú đang chọn nằm ở khóa `dau-ngay:look:v1` và `dau-ngay:note-view:v1` trong `localStorage`. Cách hiện lịch âm, ngôn ngữ và ngày đầu tuần nằm ở khóa `dau-ngay:lunar:v1`, `dau-ngay:language:v1` và `dau-ngay:week-start:v1`.

Bản nháp ghi chú nằm trong `sessionStorage` với khóa `dau-ngay:drafts:v1`. Mỗi tab có bản nháp riêng và bản nháp mất khi đóng tab.

Nếu dữ liệu lịch bị hỏng và không đọc được, DayMark mở lịch trống kèm cảnh báo. Trước lần lưu tiếp theo, chuỗi gốc được chép sang khóa `dau-ngay:backup:<thời điểm>` trong `localStorage`. Nếu không tạo được bản sao, dữ liệu gốc được giữ nguyên và thay đổi mới không được lưu. DayMark không tự khôi phục hay tự xóa bản sao này. Bạn có thể xem nó trong công cụ dành cho nhà phát triển của trình duyệt, ở phần Local Storage.

Mã nguồn giữ các khóa `dau-ngay:calendar:v2` và `dau-ngay:marks:v1` để đọc được dữ liệu từ phiên bản Dấu Ngày trên cùng địa chỉ. Nhiều bản chạy chung một tên miền, giao thức và cổng sẽ dùng chung các khóa này.

## Tệp chính

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Giao diện, hộp thoại và các biểu tượng tương tác |
| `calendar.js` | Lịch, đánh dấu, nhãn màu, ghi chú, lưu trữ và chế độ chỉ xem |
| `look.js` | Đổi ảnh nền, nền lịch và mẫu lịch |
| `looks.css` | Nút tiện ích, kiểu dáng của các mẫu lịch và cách đánh dấu |
| `i18n.js` | Bản dịch tiếng Anh, tiếng Hàn và định dạng ngày tháng |
| `dial.js` | Đóng, mở nút tiện ích và hộp thông tin nhà phát triển |
| `lunar.js` | Đổi ngày dương sang ngày âm Việt Nam hoặc Hàn Quốc |
| `share.js` | Đóng gói lịch vào link chia sẻ và kiểm tra link khi mở |
| `capture.js` | Chụp lịch thành ảnh PNG và chép vào bộ nhớ tạm |
| `calendar.css` | Bố cục lịch, ngày và kiểu chữ |
| `tools.css` | Bảng màu, hộp thoại và bong bóng nổi |
| `meadow.webp` | Ảnh nền |
| `preview.jpg` | Ảnh xem trước khi gửi link qua ứng dụng chat |
| `icon.svg` | Biểu tượng tab trình duyệt |
| `fonts/` | Nunito Regular và Bold, kèm [giấy phép SIL Open Font License 1.1](fonts/OFL.txt) |
