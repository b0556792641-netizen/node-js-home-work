// controllers/books.controller.js
const Book = require('../models/book.model');
const User = require('../models/user.model');
const { MAX_BORROWS } = require('../config/constants');

const getAllBooks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, name, category } = req.query;
    const filter = {};
    if (name) filter.name = { $regex: name, $options: 'i' };
    if (category) filter.category = category;
    const books = await Book.find(filter)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    res.status(200).json(books);
  } catch (err) {
    next(err);
  }
};

const getBookByCode = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    next(err);
  }
};

const addBook = async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const { isBorrowed, borrowedBy, borrowHistory, ...details } = req.body;
    const book = await Book.findByIdAndUpdate(req.params.id, details, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    next(err);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json({ message: 'Book deleted' });
  } catch (err) {
    next(err);
  }
};

const getBooksByCategory = async (req, res, next) => {
  try {
    const books = await Book.find({ category: req.params.category });
    res.status(200).json(books);
  } catch (err) {
    next(err);
  }
};

const borrowBook = async (req, res, next) => {
  try {
    const { userId, returnDate } = req.body;
    if (req.user.role !== 'admin' && req.user.id !== userId) {
  return res.status(403).json({ message: 'You can borrow only for yourself' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.borrowedBooks.length >= MAX_BORROWS) {
      return res.status(400).json({ message: `User can borrow up to ${MAX_BORROWS} books` });
    }



    // עדכון אטומי: מצליח רק אם הספר לא מושאל כרגע
    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, isBorrowed: false },
      {
        $set: { isBorrowed: true, borrowedBy: user._id },
        $push: { borrowHistory: { userId: user._id, borrowDate: new Date(), returnDate } },
      },
      { new: true }
    );
    if (!book) {
      const exists = await Book.exists({ _id: req.params.id });
      if (!exists) return res.status(404).json({ message: 'Book not found' });
      return res.status(409).json({ message: 'Book is not available' });
    }

    user.borrowedBooks.push({ bookCode: book._id, bookName: book.name, returnDate });
    await user.save();
    res.status(200).json({ message: 'Book borrowed', book: book.name });
  } catch (err) {
    next(err);
  }
};

const returnBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!book.isBorrowed) return res.status(400).json({ message: 'Book is not borrowed' });

    const user = await User.findById(book.borrowedBy);
    if (user) {
      user.borrowedBooks = user.borrowedBooks.filter((b) => !b.bookCode.equals(book._id));
      await user.save();
    }

    book.isBorrowed = false;
    book.borrowedBy = null;
    await book.save(); // ההיסטוריה נשארת
    res.status(200).json({ message: 'Book returned' });
  } catch (err) {
    next(err);
  }
};

const uploadImage = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
  res.status(200).json({ bookId: req.params.id, image: `/images/${req.file.filename}` });
};

module.exports = {
  getAllBooks, getBookByCode, addBook, updateBook, deleteBook,
  getBooksByCategory, borrowBook, returnBook, uploadImage,
};