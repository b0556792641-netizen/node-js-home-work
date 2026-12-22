const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

const bookSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, minlength: 2, maxlength: 20 },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, enum: CATEGORIES, required: true },
  isBorrowed: { type: Boolean, default: false },
  borrowedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  borrowHistory: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    borrowDate: { type: Date, default: Date.now },
    returnDate: { type: Date, required: true },
  }],
});

module.exports = mongoose.model('Book', bookSchema);