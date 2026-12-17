const { readData } = require('./store');

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function normalizeKeyword(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function loadLibraryData() {
  return {
    books: readData('books'),
    readers: readData('readers'),
    loans: readData('loans'),
  };
}

function countUnreturnedForBook(bookCode, loans) {
  return loans.filter(loan => loan.book === bookCode && loan.return_date === null).length;
}

function availableCopies(book, loans) {
  return book.copies - countUnreturnedForBook(book.code, loans);
}

function isOverdueLoan(loan, refDate) {
  return loan.return_date === null && loan.due_date < refDate;
}

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const match = /^PM(\d+)$/.exec(String(loan.code || ''));
    if (match) {
      const num = Number(match[1]);
      if (num > max) max = num;
    }
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

module.exports = {
  normalizeCode,
  normalizeKeyword,
  loadLibraryData,
  countUnreturnedForBook,
  availableCopies,
  isOverdueLoan,
  nextLoanCode,
};
