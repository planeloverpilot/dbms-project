const express = require('express');
const { getDestinations, getDestination, createDestination, updateDestination, deleteDestination } = require('../controllers/destinationController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getDestinations)
  .post(protect, authorize('Admin'), createDestination);

router.route('/:id')
  .get(getDestination)
  .put(protect, authorize('Admin'), updateDestination)
  .delete(protect, authorize('Admin'), deleteDestination);

module.exports = router;
