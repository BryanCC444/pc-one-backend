// server.config.js
require('dotenv').config();

module.exports = {
    // Configuración del servidor
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    
    // Configuración de CORS
    cors: {
        origin: process.env.CORS_ORIGIN || '*',
        credentials: true,
        optionsSuccessStatus: 200
    },
    
    // Configuración de JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'tu_secret_key_super_seguro_cambiar_en_produccion',
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    },
    
    // Configuración de Email
    email: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: process.env.EMAIL_SECURE === 'true' || false,
        user: process.env.EMAIL_USER || '',
        password: process.env.EMAIL_PASSWORD || '',
        from: process.env.EMAIL_FROM || 'noreply@eventdirectory.com'
    },
    
    // Configuración de paginación
    pagination: {
        defaultLimit: 10,
        maxLimit: 100
    },
    
    // Configuración de rate limiting
    rateLimit: {
        windowMs: 15 * 60 * 1000, // 15 minutos
        max: 100 // límite de requests por ventana
    },
    
    // Configuración de la aplicación
    app: {
        name: 'Event Directory API',
        version: '1.0.0',
        apiPrefix: '/api/v1'
    }
};
