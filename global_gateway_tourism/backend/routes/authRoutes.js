const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validatorMiddleware');

const router = express.Router();

router.post('/register', [
  body('FullName').notEmpty().withMessage('Full Name is required'),
  body('EmailAddress').isEmail().withMessage('Please provide a valid email'),
  body('Password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], validateRequest, register);

router.post('/login', [
  body('EmailAddress').isEmail().withMessage('Please provide a valid email'),
  body('Password').notEmpty().withMessage('Password is required')
], validateRequest, login);

router.get('/me', protect, getMe);

module.exports = router;
