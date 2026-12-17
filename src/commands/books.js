const { loadLibraryData, availableCopies } = require('../library-helpers');

function runBooks() {
  const { books, loans } = loadLibraryData();
  const lines = books.map((book) => {
    const avail = availableCopies(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | còn ${avail}/${book.copies}`;
  });
  return { code: 0, lines };
}

module.exports = { runBooks };
