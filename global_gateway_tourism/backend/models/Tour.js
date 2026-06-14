const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Destination = require('./Destination');

const Tour = sequelize.define('Tour', {
  TourID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  DestinationID: {
    type: DataTypes.INTEGER,
    references: {
      model: Destination,
      key: 'DestinationID',
    },
  },
  TourTitle: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  DurationInDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  PricePerPerson: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  MaxCapacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
}, {
  tableName: 'Tours',
  timestamps: false,
});

module.exports = Tour;
