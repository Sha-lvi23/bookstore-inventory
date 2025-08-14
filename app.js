const { setupDatabase, getPool } = require('./database');

// --- Function to Add an Author ---
const addAuthor = async (name, bio) => {
  try {
    const pool = getPool();
    const sql = 'INSERT INTO authors (name, bio) VALUES (?, ?)';
    const [result] = await pool.query(sql, [name, bio]);
    console.log(`✅ Successfully added author: ${name} (ID: ${result.insertId})`);
  } catch (error) {
    console.error('❌ Error adding author:', error);
  }
};

// --- Function to Add a Book ---
const addBook = async (title, authorId, genre, price, stock) => {
  try {
    const pool = getPool();
    const sql = 'INSERT INTO books (title, author_id, genre, price, stock_quantity) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(sql, [title, authorId, genre, price, stock]);
    console.log(`✅ Successfully added book: "${title}" (ID: ${result.insertId})`);
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      console.error(`❌ Error: Author with ID "${authorId}" does not exist.`);
    } else {
      console.error('❌ Error adding book:', error);
    }
  }
};

// --- Main Application Logic ---
const main = async () => {
  const args = process.argv.slice(2);
  const command = args[0];
  console.log('--- Bookstore Data Adder ---');

  switch (command) {
    case 'setup':
      await setupDatabase();
      break;
    case 'add-author':
      const name = args[1];
      const bio = args[2];
      if (!name || !bio) {
        console.log('Usage: node app.js add-author "<Author Name>" "<Author Bio>"');
        break;
      }
      await addAuthor(name, bio);
      break;
    case 'add-book':
      const [title, authorId, genre, price, stock] = args.slice(1);
      if (!title || !authorId || !genre || !price || !stock) {
        console.log('Usage: node app.js add-book "<Title>" <AuthorID> "<Genre>" <Price> <Stock>');
        break;
      }
      await addBook(title, authorId, genre, price, stock);
      break;
    default:
      console.log('Available commands: setup, add-author, add-book');
      break;
  }

  const pool = getPool();
  if (pool) {
      await pool.end();
  }
  console.log('-----------------------------');
};

main().catch(error => {
  console.error('An unexpected error occurred:', error);
  process.exit(1);
});
