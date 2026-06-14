const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  UserID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  FullName: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  EmailAddress: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  PasswordHash: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  PhoneNumber: {
    type: DataTypes.STRING(20),
  },
  AccountRole: {
    type: DataTypes.ENUM('Admin', 'Customer'),
    defaultValue: 'Customer',
  },
}, {
  tableName: 'Users',
  timestamps: false,
});

module.exports = User;
