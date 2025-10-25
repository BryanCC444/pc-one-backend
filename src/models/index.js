// src/models/index.js
const sequelize = require('../config/db.config');
const User = require('./user.model');
const Category = require('./category.model');
const Event = require('./event.model');
const EventRegistration = require('./eventRegistration.model');
const ConfirmationToken = require('./confirmationToken.model');

// ==========================================
// RELACIONES ENTRE MODELOS
// ==========================================

// Categoría - Evento (1:N)
Category.hasMany(Event, { 
  foreignKey: 'categoryId', 
  as: 'events',
  onDelete: 'RESTRICT'
});
Event.belongsTo(Category, { 
  foreignKey: 'categoryId', 
  as: 'category' 
});

// Usuario - Evento (Creador) (1:N)
User.hasMany(Event, { 
  foreignKey: 'createdBy', 
  as: 'createdEvents',
  onDelete: 'RESTRICT'
});
Event.belongsTo(User, { 
  foreignKey: 'createdBy', 
  as: 'creator' 
});

// Evento - Registro de Evento (1:N)
Event.hasMany(EventRegistration, { 
  foreignKey: 'eventId', 
  as: 'registrations',
  onDelete: 'CASCADE'
});
EventRegistration.belongsTo(Event, { 
  foreignKey: 'eventId', 
  as: 'event' 
});

// Usuario - Registro de Evento (1:N)
User.hasMany(EventRegistration, { 
  foreignKey: 'userId', 
  as: 'eventRegistrations',
  onDelete: 'SET NULL'
});
EventRegistration.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

// Registro de Evento - Token de Confirmación (1:N)
EventRegistration.hasMany(ConfirmationToken, { 
  foreignKey: 'registrationId', 
  as: 'confirmationTokens',
  onDelete: 'CASCADE'
});
ConfirmationToken.belongsTo(EventRegistration, { 
  foreignKey: 'registrationId', 
  as: 'registration' 
});

// Usuario - Token de Confirmación (1:N)
User.hasMany(ConfirmationToken, { 
  foreignKey: 'userId', 
  as: 'tokens',
  onDelete: 'CASCADE'
});
ConfirmationToken.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

// ==========================================
// EXPORTAR TODOS LOS MODELOS
// ==========================================

const db = {
  sequelize,
  User,
  Category,
  Event,
  EventRegistration,
  ConfirmationToken
};

module.exports = db;
