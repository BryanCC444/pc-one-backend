// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { verifyToken, checkRole, requireEmailVerification } = require('../middlewares/auth.middleware');

/**
 * ==========================================
 * RUTAS DE AUTENTICACIÓN
 * ==========================================
 * Todas las rutas relacionadas con registro, login y gestión de usuarios
 */

// ==================== RUTAS PÚBLICAS (sin autenticación) ====================
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// ==================== RUTAS PROTEGIDAS (requieren token) ====================
// Para usar estas rutas, incluir header: Authorization: Bearer <token>

// Ver perfil del usuario autenticado
router.get('/profile', verifyToken, authController.getProfile);

// Actualizar perfil del usuario autenticado
router.put('/profile', verifyToken, authController.updateProfile);

/**
 * ==========================================
 * EJEMPLOS DE IMPLEMENTACIÓN JWT
 * ==========================================
 * 
 * 1. RUTA CON AUTENTICACIÓN OBLIGATORIA:
 *    router.get('/profile', verifyToken, authController.getProfile);
 * 
 * 2. RUTA CON VERIFICACIÓN DE ROL:
 *    router.delete('/users/:id', verifyToken, checkRole('admin'), controller.deleteUser);
 * 
 * 3. RUTA CON MÚLTIPLES ROLES:
 *    router.post('/events', verifyToken, checkRole('admin', 'organizer'), controller.createEvent);
 * 
 * 4. RUTA QUE REQUIERE EMAIL VERIFICADO:
 *    router.post('/events/:id/register', verifyToken, requireEmailVerification, controller.register);
 * 
 * 5. COMBINACIÓN DE MIDDLEWARES:
 *    router.put('/events/:id', 
 *      verifyToken, 
 *      checkRole('admin', 'organizer'), 
 *      requireEmailVerification, 
 *      controller.updateEvent
 *    );
 */

module.exports = router;
