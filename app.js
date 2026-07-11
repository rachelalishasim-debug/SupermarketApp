const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');

const app = express();

// Create MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Alishafr0.',
    database: 'c237_supermarketapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }

    console.log('Connected to MySQL database');
});

// Multer file upload setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images');
    },

    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }
});

const upload = multer({
    storage: storage
});

// Set up EJS
app.set('view engine', 'ejs');

// Enable static files
app.use(express.static('public'));

// Enable normal form processing
app.use(express.urlencoded({
    extended: false
}));

// Home page - show all products
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM products';

    connection.query(sql, (error, results) => {
        if (error) {
            console.error(
                'Database query error:',
                error.message
            );

            return res.send('Error retrieving products');
        }

        res.render('index', {
            products: results
        });
    });
});

// View one product
app.get('/product/:id', (req, res) => {
    const productId = req.params.id;

    const sql =
        'SELECT * FROM products WHERE productId = ?';

    connection.query(
        sql,
        [productId],
        (error, results) => {
            if (error) {
                console.error(
                    'Database query error:',
                    error.message
                );

                return res.send(
                    'Error retrieving product by ID'
                );
            }

            if (results.length > 0) {
                res.render('product', {
                    product: results[0]
                });
            } else {
                res.send('Product not found');
            }
        }
    );
});

// Show add product form
app.get('/addProduct', (req, res) => {
    res.render('addProduct');
});

// Add product
app.post(
    '/addProduct',
    upload.single('image'),
    (req, res) => {
        const {
            name,
            quantity,
            price
        } = req.body;

        let image;

        if (req.file) {
            image = req.file.filename;
        } else {
            image = null;
        }

        const sql = `
            INSERT INTO products
            (productName, quantity, price, image)
            VALUES (?, ?, ?, ?)
        `;

        connection.query(
            sql,
            [name, quantity, price, image],
            (error, results) => {
                if (error) {
                    console.error(
                        'Error adding product:',
                        error.message
                    );

                    return res.send(
                        'Error adding product'
                    );
                }

                res.redirect('/');
            }
        );
    }
);

// Show edit product form
app.get('/editProduct/:id', (req, res) => {
    const productId = req.params.id;

    const sql =
        'SELECT * FROM products WHERE productId = ?';

    connection.query(
        sql,
        [productId],
        (error, results) => {
            if (error) {
                console.error(
                    'Database query error:',
                    error.message
                );

                return res.send(
                    'Error retrieving product by ID'
                );
            }

            if (results.length > 0) {
                res.render('editProduct', {
                    product: results[0]
                });
            } else {
                res.send('Product not found');
            }
        }
    );
});

// Update product
app.post(
    '/editProduct/:id',
    upload.single('image'),
    (req, res) => {
        const productId = req.params.id;

        const {
            name,
            quantity,
            price,
            currentImage
        } = req.body;

        let image;

        if (req.file) {
            image = req.file.filename;
        } else {
            image = currentImage;
        }

        const sql = `
            UPDATE products
            SET productName = ?,
                quantity = ?,
                price = ?,
                image = ?
            WHERE productId = ?
        `;

        connection.query(
            sql,
            [
                name,
                quantity,
                price,
                image,
                productId
            ],
            (error, results) => {
                if (error) {
                    console.error(
                        'Error updating product:',
                        error.message
                    );

                    return res.send(
                        'Error updating product'
                    );
                }

                res.redirect('/');
            }
        );
    }
);

// Delete product
app.get('/deleteProduct/:id', (req, res) => {
    const productId = req.params.id;

    const sql =
        'DELETE FROM products WHERE productId = ?';

    connection.query(
        sql,
        [productId],
        (error, results) => {
            if (error) {
                console.error(
                    'Error deleting product:',
                    error.message
                );

                return res.send(
                    'Error deleting product'
                );
            }

            res.redirect('/');
        }
    );
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});