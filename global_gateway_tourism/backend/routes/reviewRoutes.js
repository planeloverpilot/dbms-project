const express = require('express');
const { getTourReviews, createReview, deleteReview, toggleReaction } = require('../controllers/reviewController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router({ mergeParams: true });

// Route can be accessed via /tours/:tourId/reviews OR /reviews directly
router.route('/')
  .get(getTourReviews)
  .post(protect, createReview);

router.route('/:id')
  .delete(protect, deleteReview);

router.route('/:id/react')
  .post(protect, toggleReaction);

module.exports = router;
