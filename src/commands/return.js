const { writeData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { normalizeCode, loadLibraryData } = require('../library-helpers');

function runReturn(args) {
  const rawLoan = String((args && args[0]) || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const { loans } = loadLibraryData();
  const idx = loans.findIndex((l) => normalizeCode(l.code) === normalizeCode(rawLoan));
  if (idx < 0) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  const loan = loans[idx];
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const returnDate = today();
  const nextLoans = loans.map((item, i) => (i === idx ? { ...item, return_date: returnDate } : item));
  writeData('loans', nextLoans);

  const lateDays = daysBetween(loan.due_date, returnDate);
  const lateNote = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateNote}`],
  };
}

module.exports = { runReturn };
