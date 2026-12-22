// controllers/user.controller.js
const User = require('../models/user.model');
const generateToken = require('../utils/token');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
};

const signUp = async (req, res, next) => {
  try {
    const { role, borrowedBooks, ...data } = req.body; // לא מאפשרים לקבוע role בהרשמה
    const user = await User.create(data);
    res.status(201).json({ user, token: generateToken(user) });
  } catch (err) {
    next(err);
  }
};

const signIn = async (req, res, next) => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password);
    if (!user) return res.status(401).json({ message: 'Wrong email or password' });
    res.status(200).json({ user, token: generateToken(user) });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'You can update only your own account' });
    }
    const { role, borrowedBooks, ...changes } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    Object.assign(user, changes);
    await user.save(); 
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, signUp, signIn, updateUser };