# Quy ước dự án Thư viện sách (`library`)

## Lệnh
- Chạy bộ test hợp đồng: `npm test` (chạy trên bản sao dữ liệu, không đổi dữ liệu thật).
- Chạy thử từng lệnh qua bản sao dữ liệu (hôm nay mặc định `2026-12-18`): `node scripts/try.js books`, `node scripts/try.js overdue`, `node scripts/try.js search mang`.
- Cú pháp chạy trực tiếp chương trình: `node src/app.js <lệnh> [tham số]`.

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)` trả `{ code, lines, errors }`).
- `src/store.js`: `readData` và `writeData` đọc/ghi JSON theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate` xử lý ngày UTC theo `TODAY`.
- `data/books.json`, `data/readers.json`, `data/loans.json`: dữ liệu gốc của thư viện.
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử lệnh nối bằng `+` trên bản sao tạm của `data/`.
- `test/contract.test.js`: bộ kiểm 18 ca hợp đồng gốc.

## Quy ước code
- Dùng Node 18+ thuần, chuẩn CommonJS (`require` / `module.exports`), không phụ thuộc ngoài.
- Mọi thao tác đọc/ghi JSON bắt buộc gọi `readData` và `writeData` từ `src/store.js`.
- Ngày hiện tại bắt buộc lấy từ `today()` trong `src/dates.js`; lưu `YYYY-MM-DD`, hiển thị `dd/mm/yyyy`.
- Lệnh hợp lệ in bằng `console.log` và trả mã thoát `0`; lỗi người dùng in đúng một dòng bằng `console.error`, không in `console.log`, mã thoát `1` và không ghi đè dữ liệu.
- Câu chữ kết quả, câu lỗi và thứ tự kiểm lỗi tuân thủ đúng từng chữ theo `docs/contract.md`.
- Chuẩn hóa mã nhập vào bằng cách bỏ khoảng trắng hai đầu và không phân biệt hoa thường; câu lỗi `Không có ...` giữ nguyên chuỗi đã cắt khoảng trắng người dùng nhập.

## Không được làm
- Không sửa tay các tệp trong `data/` (`books.json`, `readers.json`, `loans.json`).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` hoặc `package.json`.
- Không cài gói npm (`npm install`) hay thêm phụ thuộc bên ngoài.
- Không tự chạy `git commit` hay sửa lịch sử git.
