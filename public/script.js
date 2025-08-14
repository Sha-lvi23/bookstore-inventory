document.addEventListener('DOMContentLoaded', () => {
    const booksTableBody = document.getElementById('books-table-body');
    const salesTableBody = document.getElementById('sales-table-body');
    const saleForm = document.getElementById('sale-form');

    const fetchBooks = async () => {
        try {
            const response = await fetch('/api/books');
            const books = await response.json();
            booksTableBody.innerHTML = '';
            books.forEach(book => {
                const row = `<tr>
                    <td>${book.id}</td>
                    <td>${book.title}</td>
                    <td>${book.author_name}</td>
                    <td>${book.genre}</td>
                    <td>$${Number(book.price).toFixed(2)}</td>
                    <td>${book.stock_quantity}</td>
                </tr>`;
                booksTableBody.innerHTML += row;
            });
        } catch (error) {
            console.error('Error fetching books:', error);
        }
    };

    const fetchSalesReport = async () => {
        try {
            const response = await fetch('/api/sales');
            const sales = await response.json();
            salesTableBody.innerHTML = '';
            sales.forEach(sale => {
                const row = `<tr>
                    <td>${sale.sale_id}</td>
                    <td>${sale.title}</td>
                    <td>${sale.author_name}</td>
                    <td>${sale.quantity_sold}</td>
                    <td>$${Number(sale.total_price).toFixed(2)}</td>
                    <td>${new Date(sale.sale_date).toLocaleString()}</td>
                </tr>`;
                salesTableBody.innerHTML += row;
            });
        } catch (error) {
            console.error('Error fetching sales report:', error);
        }
    };

    saleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const bookId = document.getElementById('sale-book-id').value;
        const quantitySold = document.getElementById('sale-quantity').value;

        try {
            const response = await fetch('/api/sales', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookId: parseInt(bookId), quantitySold: parseInt(quantitySold) })
            });
            const result = await response.json();
            if (response.ok) {
                alert('Sale recorded successfully!');
                saleForm.reset();
                fetchBooks();
                fetchSalesReport();
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error('Failed to record sale:', error);
            alert('An error occurred while recording the sale.');
        }
    });

    fetchBooks();
    fetchSalesReport();
});
