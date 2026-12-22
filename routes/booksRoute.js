// routes/book.route.js
const express = require('express');
const router = express.Router();
const validate = require('../middlewars/validate');
const upload = require('../middlewars/upload');
const { bookSchema, bookUpdateSchema, borrowSchema } = require('../validations/schemas');
const booksController = require('../controllers/books.controller');
const { checkAuth } = require('../middlewars/auth'); 

router.post('/:id/borrow', checkAuth, validate(borrowSchema), booksController.borrowBook);
router.get('/', booksController.getAllBooks);
router.get('/category/:category', booksController.getBooksByCategory);
router.get('/:id', booksController.getBookByCode);
router.post('/', validate(bookSchema), booksController.addBook);
router.put('/:id', validate(bookUpdateSchema), booksController.updateBook);
router.delete('/:id', booksController.deleteBook);
router.post('/:id/borrow', validate(borrowSchema), booksController.borrowBook);
router.post('/:id/return', booksController.returnBook);
router.post('/:id/image', upload.single('image'), booksController.uploadImage);

module.exports = router;