// src/routes/index.js
const express = require('express');
const router = express.Router();
const serverConfig = require('../config/server.config');
const authRoutes = require('./auth.routes');
const eventRoutes = require('./event.routes');

// Ruta principal de bienvenida/verificación
router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: '¡API funcionando correctamente! ✅',
        api: {
            name: serverConfig.app.name,
            version: serverConfig.app.version,
            environment: serverConfig.nodeEnv
        },
        endpoints: {
            auth: `${serverConfig.app.apiPrefix}/auth`,
            events: `${serverConfig.app.apiPrefix}/events`,
            health: `${serverConfig.app.apiPrefix}/health`
        },
        timestamp: new Date().toISOString()
    });
});

// Ruta de health check
router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        environment: serverConfig.nodeEnv
    });
});

// Rutas de autenticación
//router.use('/auth', authRoutes);

// Rutas de eventos
//router.use('/events', eventRoutes);

// Manejo de rutas no encontradas
router.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

module.exports = router;
