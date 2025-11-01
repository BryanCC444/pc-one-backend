// src/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
const serverConfig = require('../config/server.config');
const db = require('../models');

/**
 * Middleware para verificar el token JWT
 * Extrae el token del header Authorization y verifica su validez
 */
const verifyToken = async (req, res, next) => {
    try {
        // Obtener token del header
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Token no proporcionado. Acceso denegado.'
            });
        }

        // Verificar formato: "Bearer TOKEN"
        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({
                success: false,
                message: 'Formato de token inválido. Usar: Bearer {token}'
            });
        }

        const token = parts[1];

        // Verificar token
        const decoded = jwt.verify(token, serverConfig.jwt.secret);

        // Buscar usuario en la base de datos
        const user = await db.User.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado. Token inválido.'
            });
        }

        // Verificar que el usuario esté activo
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Usuario inactivo. Contacta al administrador.'
            });
        }

        // Adjuntar usuario al request para usarlo en otros middlewares/controladores
        req.user = user;
        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token inválido'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expirado. Por favor inicia sesión nuevamente.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error al verificar token',
            error: error.message
        });
    }
};

/**
 * Middleware para verificar roles específicos
 * @param  {...string} roles - Lista de roles permitidos (ej: 'admin', 'organizer')
 */
const checkRole = (...roles) => {
    return (req, res, next) => {
        // Verificar que el usuario esté autenticado
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no autenticado'
            });
        }

        // Verificar que el rol del usuario esté en la lista de roles permitidos
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Acceso denegado. Se requiere uno de los siguientes roles: ${roles.join(', ')}`
            });
        }

        next();
    };
};

/**
 * Middleware para verificar que el usuario esté verificado por email
 */
const requireEmailVerification = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Usuario no autenticado'
        });
    }

    if (!req.user.isEmailVerified) {
        return res.status(403).json({
            success: false,
            message: 'Email no verificado. Por favor verifica tu correo electrónico.'
        });
    }

    next();
};

/**
 * Middleware opcional de autenticación
 * No falla si no hay token, pero si hay uno lo verifica
 * Útil para rutas que cambian comportamiento según si el usuario está autenticado
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            req.user = null;
            return next();
        }

        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            req.user = null;
            return next();
        }

        const token = parts[1];
        const decoded = jwt.verify(token, serverConfig.jwt.secret);

        const user = await db.User.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });

        req.user = user || null;
        next();

    } catch (error) {
        req.user = null;
        next();
    }
};

module.exports = {
    verifyToken,
    checkRole,
    requireEmailVerification,
    optionalAuth
};
