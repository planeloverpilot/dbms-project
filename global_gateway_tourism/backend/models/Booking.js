const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Tour = require('./Tour');

const Booking = sequelize.define('Booking', {
  BookingID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  UserID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'UserID',
    },
  },
  TourID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Tour,
      key: 'TourID',
    },
  },
  TravelDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  NumberOfPeople: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  TotalAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  BookingStatus: {
    type: DataTypes.ENUM('Confirmed', 'Pending', 'Cancelled'),
    defaultValue: 'Pending',
  },
}, {
  tableName: 'Bookings',
  timestamps: false,
});

module.exports = Booking;
