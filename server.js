// server.js
// =====================================================
// Arranque de la aplicación con Sequelize + SQL Server + Swagger
// =====================================================
require('dotenv').config();
const express = require('express');
const app = express();
const sequelize = require('./src/config/db.config');
const { sendMail } = require('./src/utils/mailer');

// Swagger
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

// Middleware
app.use(express.json());

// ==================== SWAGGER CONFIG ====================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Event Directory API',
      version: '1.0.0',
      description: 'Documentación interactiva de la API de eventos'
    },
  },
  apis: ['./src/routes/*.js', './server.js'], // rutas donde Swagger buscará comentarios JSDoc
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ==================== ENDPOINTS ====================

/**
 * @swagger
 * /api/status:
 *   get:
 *     summary: Verifica conexión a la base de datos
 *     responses:
 *       200:
 *         description: Conexión exitosa
 */
app.get('/api/status', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', message: 'Conexión a SQL Server exitosa' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

/**
 * @swagger
 * /api/test-mail:
 *   get:
 *     summary: Envía un correo de prueba fijo
 *     responses:
 *       200:
 *         description: Correo enviado correctamente
 */
app.get('/api/test-mail', async (req, res) => {
  try {
    await sendMail("destinatario@gmail.com", "Prueba de correo", "Este es un correo de prueba desde Eventos App");
    res.json({ status: 'ok', message: 'Correo enviado correctamente' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

/**
 * @swagger
 * /api/send-mail:
 *   post:
 *     summary: Envía un correo dinámico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               to:
 *                 type: string
 *               subject:
 *                 type: string
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Correo enviado correctamente
 */
app.post('/api/send-mail', async (req, res) => {
  const { to, subject, text } = req.body;
  try {
    await sendMail(to, subject, text);
    res.json({ status: 'ok', message: `Correo enviado a ${to}` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ==================== INICIAR SERVIDOR ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Conexión a SQL Server exitosa.");
    console.log(`🚀 Servidor escuchando en el puerto ${PORT}`);
    console.log(`📖 Swagger disponible en http://localhost:${PORT}/api-docs`);
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error.message);
  }
});
