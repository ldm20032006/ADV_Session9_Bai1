# Spec: Quản lý thư viện sách

Người duyệt: Đinh Trọng Ân · Trạng thái: đã duyệt

## User story

Là chị Ngọc (thủ thư câu lạc bộ Đọc sách), mình muốn có chương trình dòng lệnh quản lý mượn trả, theo dõi phiếu quá hạn và tìm nhanh sách theo từ khóa không dấu kèm trạng thái còn hay hết bản, để thay thế việc ghi và dò sổ tay từng dòng.

## Các cách đã cân nhắc

- Lệnh riêng `search <từ khóa>` (đã chọn): tìm không dấu, không phân biệt hoa thường trên tên sách và tác giả, giữ thứ tự dữ liệu gốc và in ngay trạng thái `còn sách` hoặc `hết sách`, phù hợp yêu cầu "gõ một chữ là ra", "gõ không dấu, chữ thường" của chị Ngọc.
- Thêm cờ lọc vào lệnh `books`: không chọn vì câu lệnh dài hơn khi gõ nhanh và dễ trộn lẫn với hợp đồng cố định của `books`.

## Thiết kế lệnh mở rộng `search`

- Cú pháp: `node src/app.js search <từ khóa>` (các tham số sau `search` ghép bằng dấu cách rồi cắt khoảng trắng hai đầu).
- Chuẩn hóa từ khóa và tên sách/tác giả: bỏ dấu tiếng Việt (kể cả `đ`/`Đ` thành `d`), chuyển chữ thường, gộp khoảng trắng liên tiếp.
- Khớp khi tên sách hoặc tên tác giả sau chuẩn hóa chứa từ khóa sau chuẩn hóa; giữ nguyên thứ tự trong `books.json`.
- Định dạng mỗi dòng kết quả: `<mã> | <tên> | <tác giả> | còn <còn>/<tổng> (còn sách)` nếu số bản còn > 0, hoặc `(hết sách)` nếu số bản còn = 0.
- Nếu không khớp cuốn nào: in `Không tìm thấy sách phù hợp với từ khóa "<từ khóa>"` (mã thoát 0). Nếu thiếu từ khóa: in `Cách dùng: node src/app.js search <từ khóa>` qua `console.error` (mã thoát 1).

## Tiêu chí chấp nhận

1. Lệnh books liệt kê đủ 8 đầu sách theo thứ tự dữ liệu với số bản còn đúng: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.
2. Lệnh borrow tạo phiếu mới hạn trả sau 14 ngày (bạn đọc có phiếu hạn đúng hôm nay chưa quá hạn vẫn mượn được): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
3. Lệnh borrow chuẩn hóa mã viết thường và cập nhật số bản còn: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0.
4. Lệnh borrow báo lỗi khi thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1.
5. Lệnh borrow báo lỗi khi không có sách và giữ nguyên chữ người dùng nhập: `node scripts/try.js borrow s99 BD01` → `Không có sách s99`, mã thoát 1.
6. Lệnh borrow báo lỗi khi không có bạn đọc: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09`, mã thoát 1.
7. Lệnh borrow ưu tiên lỗi bạn đọc có phiếu quá hạn trước lỗi sách hết bản: `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
8. Lệnh borrow báo lỗi khi bạn đọc đang giữ đủ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
9. Lệnh borrow báo lỗi khi sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản`, mã thoát 1.
10. Lệnh borrow báo lỗi không làm thay đổi dữ liệu: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0.
11. Lệnh return trả sách đúng hạn và không phân biệt hoa thường mã phiếu: `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
12. Lệnh return trả sách trễ hạn kèm số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0.
13. Lệnh return báo lỗi khi thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1.
14. Lệnh return báo lỗi khi không có phiếu: `node scripts/try.js return PM999` → `Không có phiếu PM999`, mã thoát 1.
15. Lệnh return báo lỗi khi phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.
16. Lệnh overdue liệt kê phiếu quá hạn theo thứ tự hạn sớm trước: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0.
17. Lệnh overdue in thông báo khi không còn phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn`, mã thoát 0.
18. Nhập lệnh không tồn tại in khối cách dùng: `node scripts/try.js delete-all` → `Cách dùng:`, mã thoát 1.
19. Lệnh search tìm theo chủ đề không dấu chữ thường và báo còn bản: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)`, mã thoát 0.
20. Lệnh search tìm theo tên tác giả có chữ đ không dấu: `node scripts/try.js search "do hoang"` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)`, mã thoát 0.
21. Lệnh search với sách đang hết bản hiển thị rõ hết sách: `node scripts/try.js search "giai thuat"` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)`, mã thoát 0.
22. Lệnh search thông báo khi không có sách phù hợp: `node scripts/try.js search python` → `Không tìm thấy sách phù hợp với từ khóa "python"`, mã thoát 0.
23. Lệnh search báo lỗi khi thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.

## Ngoài phạm vi

- Không hỗ trợ thêm, sửa hoặc xóa đầu sách và bạn đọc qua dòng lệnh (chị Ngọc tự cập nhật tệp JSON).
- Không phân trang, sắp xếp tùy biến hoặc lọc nhiều điều kiện phức tạp trong lệnh `search`.
- Không gia hạn phiếu mượn, tính tiền phạt hay tạo giao diện web và API mạng.
