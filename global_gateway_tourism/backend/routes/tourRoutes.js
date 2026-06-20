const express = require('express');
const { getTours, getTour, createTour, updateTour, deleteTour, getTourAvailability } = require('../controllers/tourController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getTours)
  .post(protect, authorize('Admin'), createTour);

router.route('/:id')
  .get(getTour)
  .put(protect, authorize('Admin'), updateTour)
  .delete(protect, authorize('Admin'), deleteTour);

router.get('/debug/bookings', async (req, res) => {
  const { Booking } = require('../models');
  const b = await Booking.findAll();
  res.json(b);
});

router.route('/:id/availability')
  .get(getTourAvailability);

module.exports = router;
