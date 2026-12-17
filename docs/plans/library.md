# Plan: Quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Tiện ích chuẩn hóa và tính toán thư viện

**Files:**
- Create: `src/library-helpers.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today` từ `src/dates.js`
- Produces: `normalizeCode`, `normalizeKeyword`, `loadLibraryData`, `countUnreturnedForBook`, `availableCopies`, `isOverdueLoan`, `nextLoanCode`

1. Tạo `src/library-helpers.js` (CommonJS) với các hàm:
   - `normalizeCode(value)`: cắt khoảng trắng hai đầu và chuyển chữ hoa (`String(value || '').trim().toUpperCase()`).
   - `normalizeKeyword(text)`: chuẩn hóa NFD, bỏ dấu thanh, chuyển `đ`/`Đ` thành `d`, chữ thường, gộp khoảng trắng.
   - `loadLibraryData()`: đọc `books`, `readers`, `loans` qua `readData`.
   - `countUnreturnedForBook(bookCode, loans)`: đếm số phiếu có `return_date === null` và `book === bookCode`.
   - `availableCopies(book, loans)`: trả `book.copies - countUnreturnedForBook(book.code, loans)`.
   - `isOverdueLoan(loan, refDate)`: trả `loan.return_date === null && loan.due_date < refDate`.
   - `nextLoanCode(loans)`: tìm số lớn nhất sau tiền tố `PM`, cộng 1 và đệm đủ 3 chữ số (`PM010`).
2. Kiểm tra lại giao diện hàm bằng Node trên dữ liệu bản sao hiện tại.
- Run: `node -e "const h=require('./src/library-helpers'); const d=h.loadLibraryData(); console.log(d.books.length, h.availableCopies(d.books[2], d.loans), h.nextLoanCode(d.loans));"`
  Expected: `8 2 PM010`
- Run: `node scripts/try.js books`
  Expected: `Cách dùng:` và `mã thoát 1`
3. Dừng lại để người dùng đọc diff (không chạy git commit).

### Task 2: Khung điều phối lệnh và lệnh books

**Files:**
- Create: `src/commands/books.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `loadLibraryData`, `availableCopies` từ Task 1 (`src/library-helpers.js`)
- Produces: `runBooks`, bộ điều phối lệnh trong `src/app.js`

1. Tạo `src/commands/books.js` xuất hàm `runBooks()`: đọc `books` và `loans` qua `loadLibraryData()`, định dạng từng dòng `<code > | <name> | <author> | còn <còn>/<copies>` theo đúng thứ tự `books.json`, trả `{ code: 0, lines }`.
2. Cập nhật `src/app.js`: tách hàm `run(params)` để khi thiếu lệnh hoặc lệnh không thuộc danh sách hỗ trợ thì trả `{ code: 1, errors: USAGE }`; gắn nhánh `books` gọi `runBooks()`.
- Run: `node scripts/try.js books`
  Expected:
  ```text
  S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
  S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
  S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
  S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
  S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
  S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
  S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
  S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
  mã thoát 0
  ```
- Run: `node scripts/try.js delete-all`
  Expected: `Cách dùng:` và `mã thoát 1`
3. Dừng lại để người dùng đọc diff (không chạy git commit).

### Task 3: Lệnh borrow mượn sách theo quy định

**Files:**
- Create: `src/commands/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode`, `loadLibraryData`, `availableCopies`, `isOverdueLoan`, `nextLoanCode` từ Task 1 (`src/library-helpers.js`); `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; bộ điều phối từ Task 2 (`src/app.js`)
- Produces: `runBorrow`

1. Tạo `src/commands/borrow.js` xuất `runBorrow(args)`:
   - Nếu thiếu tham số sau khi `trim()`, trả lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã `1`.
   - Kiểm tra đúng thứ tự 5 điều kiện trong `docs/contract.md`: (1) không có sách (`Không có sách <nhập>`), (2) không có bạn đọc (`Không có bạn đọc <nhập>`), (3) bạn đọc có phiếu quá hạn (`<BD> có sách quá hạn, cần trả trước khi mượn`), (4) bạn đọc đang giữ >= 3 cuốn (`<BD> đang mượn 3 cuốn, không mượn thêm được`), (5) sách hết bản (`Sách <S> đã hết bản`).
   - Khi hợp lệ: tạo phiếu mới với `borrow_date = today()`, `due_date = addDays(borrow_date, 14)`, `return_date = null`, ghi qua `writeData('loans', ...)`, trả `Đã tạo phiếu <PM>: <S> cho <BD>, hạn trả <dd/mm/yyyy>`, mã `0`.
2. Gắn nhánh `borrow` trong `src/app.js`.
- Run: `node scripts/try.js borrow S03 BD05`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
- Run: `node scripts/try.js borrow s03 bd05 + books`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
  Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
- Run: `node scripts/try.js borrow s99 BD01`
  Expected: `Không có sách s99` và `mã thoát 1`
- Run: `node scripts/try.js borrow S01 BD09`
  Expected: `Không có bạn đọc BD09` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD04`
  Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S03 BD03`
  Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
  Expected: `Sách S02 đã hết bản` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05 + books`
  Expected: `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`
3. Dừng lại để người dùng đọc diff (không chạy git commit).

### Task 4: Lệnh return trả sách và tính số ngày trễ

**Files:**
- Create: `src/commands/return.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode`, `loadLibraryData` từ Task 1 (`src/library-helpers.js`); `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; bộ điều phối từ Task 2 (`src/app.js`)
- Produces: `runReturn`

1. Tạo `src/commands/return.js` xuất `runReturn(args)`:
   - Thiếu mã phiếu (sau `trim()`): trả `Cách dùng: node src/app.js return <mã phiếu>`, mã `1`.
   - Không thấy phiếu (so bằng `normalizeCode`): trả `Không có phiếu <nhập>`, mã `1`.
   - Phiếu đã có `return_date !== null`: trả `Phiếu <PM> đã trả ngày <formatDate(return_date)>`, mã `1`.
   - Hợp lệ: gán `return_date = today()`, lưu qua `writeData('loans', loans)`, tính `late = daysBetween(due_date, return_date)`, nếu `late > 0` thêm ` (trễ <late> ngày)`, trả mã `0`.
2. Gắn nhánh `return` trong `src/app.js`.
- Run: `node scripts/try.js return pm004`
  Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`
- Run: `node scripts/try.js return PM003`
  Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
- Run: `node scripts/try.js return`
  Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`
- Run: `node scripts/try.js return PM999`
  Expected: `Không có phiếu PM999` và `mã thoát 1`
- Run: `node scripts/try.js return PM001`
  Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`
3. Dừng lại để người dùng đọc diff (không chạy git commit).

### Task 5: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Create: `src/commands/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `loadLibraryData`, `isOverdueLoan` từ Task 1 (`src/library-helpers.js`); `today`, `daysBetween`, `formatDate` từ `src/dates.js`; bộ điều phối từ Task 2 (`src/app.js`)
- Produces: `runOverdue`

1. Tạo `src/commands/overdue.js` xuất `runOverdue()`: lọc các phiếu thỏa `isOverdueLoan(loan, today())`, sắp xếp theo `due_date` tăng dần rồi `code` tăng dần; nếu rỗng trả `Không có phiếu quá hạn`, ngược lại định dạng `<PM> | <S> | <BD> | hạn <dd/mm/yyyy> | trễ <n> ngày`, mã `0`.
2. Gắn nhánh `overdue` trong `src/app.js` và chạy bộ test hợp đồng.
- Run: `node scripts/try.js overdue`
  Expected:
  ```text
  PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
  PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
  mã thoát 0
  ```
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
  Expected: `Không có phiếu quá hạn` và `mã thoát 0`
- Run: `npm test`
  Expected: `18` pass, `0` fail
3. Dừng lại để người dùng đọc diff (không chạy git commit).

### Task 6: Lệnh search tìm sách không dấu và cập nhật AGENTS.md

**Files:**
- Create: `src/commands/search.js`
- Modify: `src/app.js`
- Create: `test/search.test.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `loadLibraryData`, `availableCopies`, `normalizeKeyword` từ Task 1 (`src/library-helpers.js`); bộ điều phối từ Task 2 (`src/app.js`)
- Produces: `runSearch`, dòng hướng dẫn lệnh `search` trong `USAGE`

1. Tạo `src/commands/search.js` xuất `runSearch(args)`: ghép từ khóa bằng dấu cách rồi `trim()`; nếu rỗng trả `Cách dùng: node src/app.js search <từ khóa>`, mã `1`; ngược lại lọc sách theo `normalizeKeyword(name)` hoặc `normalizeKeyword(author)` chứa từ khóa đã chuẩn hóa, giữ thứ tự dữ liệu, in `<mã> | <tên> | <tác giả> | còn <còn>/<tổng> (còn sách|hết sách)` hoặc `Không tìm thấy sách phù hợp với từ khóa "<từ khóa>"`, mã `0`.
2. Gắn nhánh `search` và bổ sung dòng mô tả lệnh vào `USAGE` trong `src/app.js`.
3. Tạo `test/search.test.js` kiểm các ca `search` và thêm ví dụ `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
- Run: `node scripts/try.js search mang`
  Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)` và `mã thoát 0`
- Run: `node scripts/try.js search "do hoang"`
  Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)` và `mã thoát 0`
- Run: `node scripts/try.js search "giai thuat"`
  Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)` và `mã thoát 0`
- Run: `node scripts/try.js search python`
  Expected: `Không tìm thấy sách phù hợp với từ khóa "python"` và `mã thoát 0`
- Run: `node scripts/try.js search`
  Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
- Run: `npm test`
  Expected: tất cả test đều `pass` (`fail 0`)
4. Dừng lại để người dùng đọc diff (không chạy git commit).
