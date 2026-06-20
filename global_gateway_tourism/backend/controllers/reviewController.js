const { Review, Tour, User, Booking, ReviewReaction } = require('../models');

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
    const review = await Review.findByPk(req.params.id, { include: [Tour] });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    
    // Only author or the host admin can delete
    const isAuthor = review.UserID === req.user.id;
    const isHostAdmin = req.user.role === 'Admin' && review.Tour && review.Tour.HostID === req.user.id;
    
    if (!isAuthor && !isHostAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this review' });
    }

    await review.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleReaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'LIKE' or 'DISLIKE'
    
    if (type !== 'LIKE' && type !== 'DISLIKE') {
      return res.status(400).json({ success: false, message: 'Invalid reaction type' });
    }

    const review = await Review.findByPk(id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    const existingReaction = await ReviewReaction.findOne({
      where: { UserID: req.user.id, ReviewID: id }
    });

    if (existingReaction) {
      if (existingReaction.ReactionType === type) {
        // Toggle off
        await existingReaction.destroy();
        if (type === 'LIKE') await review.decrement('LikesCount');
        else await review.decrement('DislikesCount');
      } else {
        // Switch reaction
        await existingReaction.update({ ReactionType: type });
        if (type === 'LIKE') {
          await review.increment('LikesCount');
          await review.decrement('DislikesCount');
        } else {
          await review.decrement('LikesCount');
          await review.increment('DislikesCount');
        }
      }
    } else {
      // New reaction
      await ReviewReaction.create({
        UserID: req.user.id,
        ReviewID: id,
        ReactionType: type
      });
      if (type === 'LIKE') await review.increment('LikesCount');
      else await review.increment('DislikesCount');
    }

    await review.reload();
    res.status(200).json({ success: true, data: { LikesCount: review.LikesCount, DislikesCount: review.DislikesCount } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
