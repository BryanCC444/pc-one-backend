// src/routes/event.routes.js
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Rutas públicas
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// Rutas protegidas (requieren autenticación)
router.post('/', authMiddleware.verifyToken, eventController.createEvent);
router.put('/:id', authMiddleware.verifyToken, eventController.updateEvent);
router.delete('/:id', authMiddleware.verifyToken, eventController.deleteEvent);

// TODO: Rutas adicionales - implementar en el controlador
// router.get('/category/:category', eventController.getEventsByCategory);
// router.get('/search', eventController.searchEvents);

module.exports = router;
