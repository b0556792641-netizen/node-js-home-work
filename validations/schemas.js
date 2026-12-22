
const Joi = require('joi');
const { CATEGORIES } = require('../config/constants');

// 1. ספר (שם 2–20 תווים, מחיר חיובי, קטגוריה מהרשימה)
const bookSchema = Joi.object({
  name: Joi.string().min(2).max(20).required(),
  price: Joi.number().positive().required(),
  category: Joi.string().valid(...CATEGORIES).required(),
});
const bookUpdateSchema = bookSchema.fork(['name', 'price', 'category'], (s) => s.optional());

// 2. משתמש (אימייל, טלפון ישראלי, סיסמא מינימום 4 תווים)
const userSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^0\d{1,2}-?\d{7}$/).required(),
  password: Joi.string().min(4).required(),
});
const userUpdateSchema = userSchema.fork(['name', 'email', 'phone', 'password'], (s) => s.optional());

// 3. השאלת ספר (מזהה משתמש + תאריך החזרה עתידי)
const borrowSchema = Joi.object({
  userId: Joi.string().required(),
  returnDate: Joi.date().greater('now').required(),
});

module.exports = { bookSchema, bookUpdateSchema, userSchema, userUpdateSchema, borrowSchema };