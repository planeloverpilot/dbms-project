const { Review, Tour, User, Booking } = require('../models');

exports.getTourReviews = async (req, res) => {
  try {
    const whereClause = {};
    if (req.params.tourId) whereClause.TourID = req.params.tourId;
    if (req.query.userId) whereClause.UserID = req.query.userId;
    
    const reviews = await Review.findAll({
      where: whereClause,
      include: [
        { model: User, attributes: ['FullName'] },
        { model: Tour, attributes: ['TourTitle'] }
      ],
      order: [['DateSubmitted', 'DESC']]
    });
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { TourID, StarRating, ReviewComment } = req.body;
    
    const hasBooked = await Booking.findOne({
      where: {
        UserID: req.user.id,
        TourID,
        BookingStatus: 'Confirmed'
      }
    });

    if (!hasBooked) {
      return res.status(403).json({ success: false, message: 'You can only review tours you have a confirmed booking for' });
    }

    const existingReview = await Review.findOne({
      where: {
        UserID: req.user.id,
        TourID
      }
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this tour.' });
    }
    
    const review = await Review.create({
      UserID: req.user.id,
      TourID,
      StarRating,
      ReviewComment
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    
    // Only admin or the author can delete
    if (review.UserID !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await review.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
