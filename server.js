const express = require('express');
const path = require('path');
const { getPool } = require('./database');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// API route to get all books
app.get('/api/books', async (req, res) => {
  try {
    const pool = getPool();
    const sql = `
      SELECT books.id, books.title, authors.name AS author_name, books.genre, books.price, books.stock_quantity 
      FROM books 
      LEFT JOIN authors ON books.author_id = authors.id
      ORDER BY books.title ASC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching books' });
  }
});

// API route to get the sales report
app.get('/api/sales', async (req, res) => {
    try {
        const pool = getPool();
        const sql = `
          SELECT sales.id AS sale_id, books.title, authors.name AS author_name, sales.quantity_sold, sales.total_price, sales.sale_date
          FROM sales
          JOIN books ON sales.book_id = books.id
          JOIN authors ON books.author_id = authors.id
          ORDER BY sales.sale_date DESC
        `;
        const [rows] = await pool.query(sql);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error generating sales report' });
    }
});

// API route to record a new sale
app.post('/api/sales', async (req, res) => {
    const { bookId, quantitySold } = req.body;
    const pool = getPool();
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [bookRows] = await connection.query('SELECT price, stock_quantity FROM books WHERE id = ? FOR UPDATE', [bookId]);
        if (bookRows.length === 0) throw new Error(`Book with ID ${bookId} not found.`);
        const book = bookRows[0];
        if (book.stock_quantity < quantitySold) throw new Error(`Not enough stock. Only ${book.stock_quantity} available.`);
        
        const newStock = book.stock_quantity - quantitySold;
        await connection.query('UPDATE books SET stock_quantity = ? WHERE id = ?', [newStock, bookId]);
        
        const totalPrice = book.price * quantitySold;
        await connection.query('INSERT INTO sales (book_id, quantity_sold, total_price) VALUES (?, ?, ?)', [bookId, quantitySold, totalPrice]);
        
        await connection.commit();
        res.status(201).json({ success: true, message: 'Sale recorded successfully!' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

app.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});
