// models/user.model.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); // או bcryptjs
const { MAX_BORROWS } = require('../config/constants');

const PHONE_REGEX = /^0\d{1,2}-?\d{7}$/;

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, match: [PHONE_REGEX, 'Invalid Israeli phone number'] },
  password: { type: String, required: true, minlength: 4 },
  registrationDate: { type: Date, default: Date.now },
  borrowedBooks: {
    type: [{
      bookCode: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
      bookName: { type: String, required: true },
      returnDate: { type: Date, required: true },
    }],
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    validate: [(arr) => arr.length <= MAX_BORROWS, `Cannot borrow more than ${MAX_BORROWS} books`],
  },
});


userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// שלב 34: פונקציה סטטית – בודקת אימייל וסיסמא, מחזירה את המשתמש או null
userSchema.statics.findByCredentials = async function (email, password) {
  const user = await this.findOne({ email });
  if (!user) return null;
  const isMatch = await bcrypt.compare(password, user.password);
  return isMatch ? user : null;
};


userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);