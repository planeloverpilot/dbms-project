const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Tour = require('./Tour');

const Review = sequelize.define('Review', {
  ReviewID: {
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
  StarRating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
  },
  ReviewComment: {
    type: DataTypes.TEXT,
  },
  DateSubmitted: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  LikesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  DislikesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'Reviews',
  timestamps: false,
});

module.exports = Review;
