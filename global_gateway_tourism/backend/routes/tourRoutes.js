const express = require('express');
const { getTours, getTour, createTour, updateTour, deleteTour } = require('../controllers/tourController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getTours)
  .post(protect, authorize('Admin'), createTour);

router.route('/:id')
  .get(getTour)
  .put(protect, authorize('Admin'), updateTour)
  .delete(protect, authorize('Admin'), deleteTour);

module.exports = router;
