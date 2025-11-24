// src/models/user.model.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db.config');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  role: { type: DataTypes.STRING(20), defaultValue: 'user', allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
  isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
  emailVerifiedAt: { type: DataTypes.DATE, allowNull: true },
  lastLogin: { type: DataTypes.DATE, allowNull: true }
}, {
  tableName: 'Users',
  timestamps: true
});

module.exports = User;
