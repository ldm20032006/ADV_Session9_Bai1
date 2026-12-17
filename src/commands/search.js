const { loadLibraryData, availableCopies, normalizeKeyword } = require('../library-helpers');

function runSearch(args) {
  const rawKeyword = (args || []).join(' ').trim();
  const query = normalizeKeyword(rawKeyword);
  if (!query) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const { books, loans } = loadLibraryData();
  const matched = books.filter(
    (book) => normalizeKeyword(book.name).includes(query) || normalizeKeyword(book.author).includes(query)
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với từ khóa "${rawKeyword}"`] };
  }

  const lines = matched.map((book) => {
    const avail = availableCopies(book, loans);
    const status = avail > 0 ? 'còn sách' : 'hết sách';
    return `${book.code} | ${book.name} | ${book.author} | còn ${avail}/${book.copies} (${status})`;
  });
  return { code: 0, lines };
}

module.exports = { runSearch };
