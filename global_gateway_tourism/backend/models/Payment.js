const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Booking = require('./Booking');

const Payment = sequelize.define('Payment', {
  PaymentID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  BookingID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Booking,
      key: 'BookingID',
    },
  },
  PaymentAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  PaymentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  PaymentMethod: {
    type: DataTypes.ENUM('Credit Card', 'UPI', 'PayPal'),
    allowNull: false,
  },
  TransactionStatus: {
    type: DataTypes.ENUM('Successful', 'Failed', 'Pending'),
    defaultValue: 'Pending',
  },
}, {
  tableName: 'Payments',
  timestamps: false,
});

module.exports = Payment;
