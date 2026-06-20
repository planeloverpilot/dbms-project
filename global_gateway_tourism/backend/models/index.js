const sequelize = require('../config/database');
const User = require('./User');
const Destination = require('./Destination');
const Tour = require('./Tour');
const Booking = require('./Booking');
const Payment = require('./Payment');
const Review = require('./Review');
const ReviewReaction = require('./ReviewReaction');

// Define Relationships

// User - Tour (Host) (1:N)
User.hasMany(Tour, { foreignKey: 'HostID', as: 'HostedTours', onDelete: 'SET NULL' });
Tour.belongsTo(User, { foreignKey: 'HostID', as: 'Host' });

// User - Destination (Admin) (1:N)
User.hasMany(Destination, { foreignKey: 'AdminID', onDelete: 'SET NULL' });
Destination.belongsTo(User, { foreignKey: 'AdminID' });

// Destination - Tour (1:N)
Destination.hasMany(Tour, { foreignKey: 'DestinationID', onDelete: 'SET NULL' });
Tour.belongsTo(Destination, { foreignKey: 'DestinationID' });

// User - Booking (1:N)
User.hasMany(Booking, { foreignKey: 'UserID', onDelete: 'CASCADE' });
Booking.belongsTo(User, { foreignKey: 'UserID' });

// Tour - Booking (1:N)
Tour.hasMany(Booking, { foreignKey: 'TourID', onDelete: 'CASCADE' });
Booking.belongsTo(Tour, { foreignKey: 'TourID' });

// Booking - Payment (1:N)
Booking.hasMany(Payment, { foreignKey: 'BookingID', onDelete: 'CASCADE' });
Payment.belongsTo(Booking, { foreignKey: 'BookingID' });

// User - Review (1:N)
User.hasMany(Review, { foreignKey: 'UserID', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'UserID' });

// Tour - Review (1:N)
Tour.hasMany(Review, { foreignKey: 'TourID', onDelete: 'CASCADE' });
Review.belongsTo(Tour, { foreignKey: 'TourID' });

// User - ReviewReaction (1:N)
User.hasMany(ReviewReaction, { foreignKey: 'UserID', onDelete: 'CASCADE' });
ReviewReaction.belongsTo(User, { foreignKey: 'UserID' });

// Review - ReviewReaction (1:N)
Review.hasMany(ReviewReaction, { foreignKey: 'ReviewID', onDelete: 'CASCADE' });
ReviewReaction.belongsTo(Review, { foreignKey: 'ReviewID' });

module.exports = {
  sequelize,
  User,
  Destination,
  Tour,
  Booking,
  Payment,
  Review,
  ReviewReaction
};
