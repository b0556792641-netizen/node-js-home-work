// routes/user.route.js
const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { checkAuth, checkAdmin } = require('../middlewares/auth');
const { userSchema, userUpdateSchema } = require('../validations/schemas');
const { getAllUsers, signUp, signIn, updateUser } = require('../controllers/user.controller');

router.get('/', checkAuth, checkAdmin, getAllUsers);          // קבלת כל המשתמשים – מנהל
router.post('/sign-up', validate(userSchema), signUp);
router.post('/sign-in', signIn);
router.put('/:id', checkAuth, validate(userUpdateSchema), updateUser); // עדכון – המשתמש עצמו

module.exports = router;