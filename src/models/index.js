// src/models/index.js
const sequelize = require('../config/db.config');
const { Sequelize } = require('sequelize');

const User = require('./user.model');
const Category = require('./category.model');
const Event = require('./event.model');
const EventRegistration = require('./eventRegistration.model');
const ConfirmationToken = require('./confirmationToken.model');

// Relaciones
User.hasMany(Event, { foreignKey: 'createdBy', as: 'createdEvents' });
Event.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

Category.hasMany(Event, { foreignKey: 'categoryId', as: 'events' });
Event.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Event.hasMany(EventRegistration, { foreignKey: 'eventId', as: 'registrations' });
EventRegistration.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

User.hasMany(EventRegistration, { foreignKey: 'userId', as: 'eventRegistrations' });
EventRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });

EventRegistration.hasMany(ConfirmationToken, { foreignKey: 'registrationId', as: 'confirmationTokens' });
ConfirmationToken.belongsTo(EventRegistration, { foreignKey: 'registrationId', as: 'registration' });

User.hasMany(ConfirmationToken, { foreignKey: 'userId', as: 'tokens' });
ConfirmationToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

const db = { sequelize, Sequelize, User, Category, Event, EventRegistration, ConfirmationToken };

module.exports = db;
