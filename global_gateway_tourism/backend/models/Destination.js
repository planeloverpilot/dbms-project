const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Destination = sequelize.define('Destination', {
  DestinationID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  CityName: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  Country: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  Description: {
    type: DataTypes.TEXT,
  },
  BestTimeToVisit: {
    type: DataTypes.STRING(100),
  },
  ClimateType: {
    type: DataTypes.STRING(100),
  },
  AdminID: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'UserID',
    },
  },
}, {
  tableName: 'Destinations',
  timestamps: false,
});

module.exports = Destination;
