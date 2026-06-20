const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Review = require('./Review');

const ReviewReaction = sequelize.define('ReviewReaction', {
  ReactionID: {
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
  ReviewID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Review,
      key: 'ReviewID',
    },
  },
  ReactionType: {
    type: DataTypes.ENUM('LIKE', 'DISLIKE'),
    allowNull: false,
  },
}, {
  tableName: 'ReviewReactions',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['UserID', 'ReviewID']
    }
  ]
});

module.exports = ReviewReaction;
