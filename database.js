const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Shalvi890@', // IMPORTANT: Use your actual MySQL password here
  database: 'bookstore_db'
};

// Define the pool variable but don't create it yet.
let pool;

// This function creates the pool if it doesn't exist, then returns it.
const getPool = () => {
    if (!pool) {
        pool = mysql.createPool(dbConfig);
    }
    return pool;
}

const setupDatabase = async () => {
  try {
    // Step 1: Create a temporary connection WITHOUT specifying the database
    const tempConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
    });

    // Step 2: Use the temporary connection to create the database
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    console.log(`Database '${dbConfig.database}' created or already exists.`);
    await tempConnection.end(); // Close the temporary connection

    // Step 3: Now that the database exists, get a connection from the pool to set up tables
    const connection = await getPool().getConnection();
    console.log('Successfully connected to the database pool.');

    // SQL statements to create our tables
    const createAuthorsTable = `
      CREATE TABLE IF NOT EXISTS authors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        bio TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    const createBooksTable = `
      CREATE TABLE IF NOT EXISTS books (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author_id INT,
        genre VARCHAR(100),
        price DECIMAL(10, 2) NOT NULL,
        stock_quantity INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL
      );
    `;
    const createSalesTable = `
      CREATE TABLE IF NOT EXISTS sales (
        id INT AUTO_INCREMENT PRIMARY KEY,
        book_id INT,
        quantity_sold INT NOT NULL,
        sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        total_price DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );
    `;

    await connection.query(createAuthorsTable);
    console.log('`authors` table is ready.');
    await connection.query(createBooksTable);
    console.log('`books` table is ready.');
    await connection.query(createSalesTable);
    console.log('`sales` table is ready.');

    connection.release();
    console.log('Database setup complete!');

  } catch (error) {
    console.error('Error setting up the database:', error);
    process.exit(1);
  }
};

module.exports = {
  setupDatabase,
  getPool // Export the function to get the pool
};
