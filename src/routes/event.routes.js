// src/routes/event.routes.js
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const { verifyToken, checkRole, optionalAuth } = require('../middlewares/auth.middleware');

/**
 * ==========================================
 * RUTAS DE EVENTOS
 * ==========================================
 * Por ahora NO tienen JWT implementado, pero aquí se muestra cómo hacerlo
 */

// ==================== RUTAS PÚBLICAS (sin autenticación) ====================
router.get('/',  checkRole('admin'), eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// ==================== RUTAS PROTEGIDAS (sin implementar aún) ====================
router.post('/', eventController.createEvent);
router.put('/:id', eventController.updateEvent);
router.delete('/:id' ,checkRole('admin'), eventController.deleteEvent);

/**
 * ==========================================
 * CÓMO IMPLEMENTAR JWT EN ESTAS RUTAS
 * ==========================================
 * 
 * 1. HACER PÚBLICAS CON AUTH OPCIONAL (recomendado para listar):
 *    router.get('/', optionalAuth, eventController.getAllEvents);
 *    // En el controlador: if (req.user) { mostrar más detalles }
 * 
 * 2. CREAR EVENTO (solo usuarios autenticados):
 *    router.post('/', verifyToken, eventController.createEvent);
 * 
 * 3. CREAR EVENTO (solo admin y organizadores):
 *    router.post('/', verifyToken, checkRole('admin', 'organizer'), eventController.createEvent);
 * 
 * 4. EDITAR EVENTO (solo creador, admin u organizador):
 *    router.put('/:id', verifyToken, eventController.updateEvent);
 *    // En el controlador verificar: if (event.createdBy !== req.user.id && !['admin', 'organizer'].includes(req.user.role))
 * 
 * 5. ELIMINAR EVENTO (solo admin):
 *    router.delete('/:id', verifyToken, checkRole('admin'), eventController.deleteEvent);
 * 
 * EJEMPLO COMPLETO DE IMPLEMENTACIÓN:
 * 
 * // Rutas públicas
 * router.get('/', optionalAuth, eventController.getAllEvents);
 * router.get('/:id', optionalAuth, eventController.getEventById);
 * 
 * // Rutas protegidas
 * router.post('/', verifyToken, checkRole('admin', 'organizer'), eventController.createEvent);
 * router.put('/:id', verifyToken, eventController.updateEvent);
 * router.delete('/:id', verifyToken, checkRole('admin'), eventController.deleteEvent);
 * 
 * // Registro a eventos (requiere usuario y email verificado)
 * router.post('/:id/register', verifyToken, requireEmailVerification, eventController.registerToEvent);
 */

// TODO: Rutas adicionales - implementar en el controlador
// router.get('/category/:category', eventController.getEventsByCategory);
// router.get('/search', eventController.searchEvents);

module.exports = router;
