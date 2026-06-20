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
  HostID: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users', // We'll set this up in index.js to point to User
      key: 'UserID',
    },
  },
  TourTitle: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  Description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  ImageUrl: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  StartDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  DurationInDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  PricePerPerson: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  MaxCapacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
}, {
  tableName: 'Tours',
  timestamps: false,
});

module.exports = Tour;
