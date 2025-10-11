// server.js
const express = require('express');
const dotenv = require('dotenv');
const db = require('./src/config/db.config'); // Importa la configuración de la DB
const router = require('./src/routes/index'); // Importa las rutas principales

dotenv.config();

const app = express();

// Middleware para parsear JSON
app.use(express.json());

// Conexión a la base de datos
db.sequelize.authenticate()
    .then(() => {
        console.log('Conexión a la base de datos SQL Server exitosa.');
        
        // Sincroniza los modelos (solo necesario en desarrollo)
        db.sequelize.sync({ force: false }).then(() => {
            console.log('Tablas sincronizadas.');
        });

    })
    .catch(err => {
        console.error('Error al conectar con la base de datos:', err.message);
    });

// Rutas
app.use('/api', router); // Prefijo /api para todas las rutas

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor Express corriendo en el puerto ${PORT}`);
});