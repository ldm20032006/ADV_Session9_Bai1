const { writeData } = require('../store');
const { today, addDays, formatDate } = require('../dates');
const {
  normalizeCode,
  loadLibraryData,
  availableCopies,
  isOverdueLoan,
  nextLoanCode,
} = require('../library-helpers');

function runBorrow(args) {
  const rawBook = String((args && args[0]) || '').trim();
  const rawReader = String((args && args[1]) || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const { books, readers, loans } = loadLibraryData();
  const book = books.find((b) => normalizeCode(b.code) === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find((r) => normalizeCode(r.code) === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentDate = today();
  const activeLoans = loans.filter((l) => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some((l) => isOverdueLoan(l, currentDate))) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loanCode = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  const nextLoans = [
    ...loans,
    {
      code: loanCode,
      book: book.code,
      reader: reader.code,
      borrow_date: currentDate,
      due_date: dueDate,
      return_date: null,
    },
  ];
  writeData('loans', nextLoans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { runBorrow };
