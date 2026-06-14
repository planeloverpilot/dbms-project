const express = require('express');
const { getPayments, createPayment } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(protect, getPayments)
  .post(protect, createPayment);

module.exports = router;
