// server.js
const express = require('express');
const dotenv = require('dotenv');
const db = require('./src/models'); // Importa todos los modelos y relaciones
const serverConfig = require('./src/config/server.config'); // Importa la configuración del servidor

dotenv.config();

const app = express();

// Middleware para parsear JSON
app.use(express.json());

// Variable para guardar el estado de la conexión
let dbConnected = false;

// Conexión a la base de datos y sincronización de modelos
db.sequelize.authenticate()
    .then(async () => {
        console.log('✅ Conexión a la base de datos SQL Server exitosa.');
        dbConnected = true;
        
        // Sincronizar modelos con la base de datos
        // alter: true actualiza las tablas sin borrar datos
        // force: false NO borra las tablas existentes
        await db.sequelize.sync({ alter: true });
        console.log('✅ Modelos sincronizados con la base de datos.');
        console.log('📋 Tablas creadas/actualizadas:');
        console.log('   - users');
        console.log('   - categories');
        console.log('   - events');
        console.log('   - event_registrations');
        console.log('   - confirmation_tokens');
    })
    .catch(err => {
        console.error('❌ Error al conectar con la base de datos:', err.message);
        dbConnected = false;
    });

// Ruta principal de verificación
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: '✅ ¡API funcionando correctamente!',
        api: {
            name: serverConfig.app.name,
            version: serverConfig.app.version,
            environment: serverConfig.nodeEnv
        },
        database: {
            connected: dbConnected,
            status: dbConnected ? 'Conectado a SQL Server' : 'No conectado'
        },
        timestamp: new Date().toISOString()
    });
});

// Ruta de health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: dbConnected ? 'OK' : 'WARNING',
        uptime: process.uptime(),
        database: dbConnected,
        timestamp: new Date().toISOString()
    });
});

// Iniciar servidor
app.listen(serverConfig.port, () => {
    console.log(`\n🚀 ${serverConfig.app.name} v${serverConfig.app.version}`);
    console.log(`📡 Servidor corriendo en http://localhost:${serverConfig.port}`);
    console.log(`🌍 Entorno: ${serverConfig.nodeEnv}`);
    console.log(`\n📍 Rutas disponibles:`);
    console.log(`   - GET http://localhost:${serverConfig.port}/`);
    console.log(`   - GET http://localhost:${serverConfig.port}/health`);
});