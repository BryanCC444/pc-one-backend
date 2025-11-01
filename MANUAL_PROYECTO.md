# 📚 MANUAL DEL PROYECTO - Event Directory API

> **Sistema de gestión de eventos con autenticación JWT y arquitectura en capas**

**Versión:** 1.0.0  
**Framework:** Express.js v5 + Sequelize ORM v6  
**Base de datos:** SQL Server 2019+  
**Patrón arquitectónico:** Controller-Service-Repository (CSR)  
**Autenticación:** JWT (JSON Web Tokens) con Bearer scheme  
**Lenguaje:** JavaScript (Node.js v18+)

---

## 📑 ÍNDICE

1. [Introducción y conceptos básicos](#1-introducción-y-conceptos-básicos)
2. [Tecnologías y dependencias](#2-tecnologías-y-dependencias)
3. [Estructura del proyecto](#3-estructura-del-proyecto)
4. [Configuración inicial](#4-configuración-inicial)
5. [Arquitectura CSR explicada](#5-arquitectura-csr-explicada)
6. [Modelos y relaciones de base de datos](#6-modelos-y-relaciones-de-base-de-datos)
7. [Autenticación JWT](#7-autenticación-jwt)
8. [Middlewares y su funcionamiento](#8-middlewares-y-su-funcionamiento)
9. [Repositorios - Capa de datos](#9-repositorios---capa-de-datos)
10. [Servicios - Lógica de negocio](#10-servicios---lógica-de-negocio)
11. [Controladores - Capa HTTP](#11-controladores---capa-http)
12. [Endpoints y API REST](#12-endpoints-y-api-rest)
13. [Comandos útiles](#13-comandos-útiles)
14. [Solución de problemas](#14-solución-de-problemas)
15. [Mejores prácticas](#15-mejores-prácticas)

---

## 1. INTRODUCCIÓN Y CONCEPTOS BÁSICOS

### 🎯 ¿Qué es una API REST?

**REST** (Representational State Transfer) es un estilo arquitectónico para diseñar APIs web que usa los métodos HTTP estándar:

| Método HTTP | Propósito | Ejemplo |
|-------------|-----------|---------|
| `GET` | Obtener recursos | Listar eventos, ver detalles |
| `POST` | Crear recursos | Registrar usuario, crear evento |
| `PUT` | Actualizar recursos completos | Actualizar evento completo |
| `PATCH` | Actualizar parcialmente | Actualizar solo título del evento |
| `DELETE` | Eliminar recursos | Eliminar evento |

### 🔄 Ciclo de vida de una petición HTTP

```
1. Cliente envía petición HTTP
   └─→ GET http://localhost:3000/api/v1/events

2. Servidor Express recibe la petición
   └─→ Router identifica la ruta

3. Middleware de autenticación (si aplica)
   └─→ Verifica token JWT

4. Controlador procesa la petición
   └─→ Valida datos de entrada

5. Servicio aplica lógica de negocio
   └─→ Validaciones, permisos, reglas

6. Repositorio consulta la base de datos
   └─→ Query SQL a través de Sequelize

7. Respuesta viaja de vuelta
   └─→ Repository → Service → Controller → Cliente

8. Cliente recibe respuesta JSON
   └─→ { success: true, data: [...] }
```

### 💡 ¿Por qué usar arquitectura en capas?

**Problema sin capas:**
```javascript
// ❌ TODO EN EL CONTROLADOR (MAL)
router.get('/events', async (req, res) => {
    // Validación mezclada con lógica
    if (!req.body.title || req.body.title.length < 3) {
        return res.status(400).json({ error: 'Título muy corto' });
    }
    
    // Query directa en el controlador
    const events = await db.Event.findAll({
        where: { status: 'published' },
        include: [{ model: db.Category }]
    });
    
    // Lógica de negocio en el controlador
    const filteredEvents = events.filter(e => e.maxCapacity > 10);
    
    res.json(filteredEvents);
});
```

**Solución con capas:**
```javascript
// ✅ SEPARADO EN CAPAS (BIEN)

// Controller: Solo maneja HTTP
router.get('/events', eventController.getAllEvents);

// Service: Lógica de negocio
const getAllEvents = (filters) => {
    // Validaciones y reglas de negocio
    const events = await eventRepository.findAll(filters);
    return events.filter(e => e.maxCapacity > 10);
};

// Repository: Solo acceso a datos
const findAll = (filters) => {
    return db.Event.findAll({
        where: filters,
        include: [{ model: db.Category }]
    });
};
```

**Beneficios:**
- ✅ **Reutilización**: El repository puede usarse en múltiples servicios
- ✅ **Testeo**: Cada capa se prueba independientemente
- ✅ **Mantenibilidad**: Cambios en BD solo afectan repositories
- ✅ **Escalabilidad**: Fácil agregar nuevas funcionalidades
- ✅ **Claridad**: Cada archivo tiene un propósito claro

---

## 2. TECNOLOGÍAS Y DEPENDENCIAS

### 📦 Instalación completa del proyecto

```bash
# 1. Inicializar proyecto Node.js
npm init -y

# 2. Instalar todas las dependencias de producción
npm install express dotenv sequelize tedious bcryptjs jsonwebtoken cors helmet morgan

# 3. Instalar dependencias de desarrollo
npm install --save-dev nodemon

# 4. Verificar instalación
npm list --depth=0
```

### 🔧 Dependencias principales (explicadas)

| Paquete | Versión | Propósito | ¿Por qué lo usamos? |
|---------|---------|-----------|---------------------|
| `express` | ^5.1.0 | Framework web | Crea servidor HTTP, maneja rutas, middleware |
| `sequelize` | ^6.37.7 | ORM | Abstrae SQL, permite escribir queries en JavaScript |
| `tedious` | ^18.6.1 | Driver SQL Server | Conecta Node.js con SQL Server |
| `dotenv` | ^16.4.7 | Variables de entorno | Carga variables desde archivo `.env` |
| `bcryptjs` | ^2.4.3 | Hash de contraseñas | Encripta contraseñas (nunca guardar en texto plano) |
| `jsonwebtoken` | ^9.0.2 | Autenticación JWT | Genera y verifica tokens de autenticación |
| `cors` | ^2.8.5 | Cross-Origin Resource Sharing | Permite peticiones desde otros dominios |
| `helmet` | ^8.0.0 | Seguridad HTTP | Protege contra vulnerabilidades comunes |
| `morgan` | ^1.10.0 | Logger HTTP | Registra todas las peticiones HTTP |
| `nodemon` | ^3.1.7 | Auto-reload | Reinicia servidor automáticamente al guardar |

### 📚 ¿Qué hace cada tecnología?

#### Express.js
```javascript
// Crea servidor web y define rutas
const express = require('express');
const app = express();

app.get('/eventos', (req, res) => {
    res.json({ mensaje: 'Lista de eventos' });
});

app.listen(3000);
```

#### Sequelize ORM
```javascript
// En lugar de escribir SQL puro:
// SELECT * FROM events WHERE status = 'published'

// Escribes JavaScript:
const events = await Event.findAll({
    where: { status: 'published' }
});
```

#### Bcrypt
```javascript
// Hash de contraseña (encriptación irreversible)
const hash = await bcrypt.hash('MiPassword123', 10);
// Resultado: $2b$10$N9qo8uLOickgx2ZMRZoMye...

// Verificar contraseña
const esValida = await bcrypt.compare('MiPassword123', hash);
// true o false
```

#### JWT (JSON Web Token)
```javascript
// Generar token
const token = jwt.sign(
    { userId: 1, email: 'user@example.com' },
    'SECRET_KEY',
    { expiresIn: '24h' }
);

// Verificar token
const payload = jwt.verify(token, 'SECRET_KEY');
// { userId: 1, email: 'user@example.com', iat: ..., exp: ... }
```

### 🎓 Conceptos importantes

**ORM (Object-Relational Mapping):**
- Convierte tablas de BD en objetos JavaScript
- Abstrae SQL para escribir código más legible
- Soporta múltiples bases de datos (MySQL, PostgreSQL, SQL Server)

**Middleware:**
- Funciones que se ejecutan **entre** la petición y la respuesta
- Pueden modificar `req` y `res`
- Se ejecutan en orden secuencial

```javascript
// Ejemplo de middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next(); // Pasa al siguiente middleware
});
```

**Hashing vs Encriptación:**
- **Hashing** (bcrypt): Irreversible, para contraseñas
- **Encriptación** (AES): Reversible, para datos sensibles

### 📊 Flujo de datos con Sequelize

```
JavaScript (Sequelize)
    ↓
ORM traduce a SQL
    ↓
Driver (tedious) envía query
    ↓
SQL Server ejecuta query
    ↓
Resultado regresa como objetos JS
    ↓
Tu código trabaja con objetos
```

---

## 2. ESTRUCTURA DEL PROYECTO

```
event-directory-api/
├── src/
│   ├── config/               # Configuraciones
│   │   ├── db.config.js      # Conexión a SQL Server
│   │   ├── database.js       # Inicialización de BD
│   │   └── server.config.js  # Variables de entorno
│   │
│   ├── models/               # Modelos de Sequelize
│   │   ├── index.js          # Centraliza modelos y relaciones
│   │   ├── user.model.js
│   │   ├── category.model.js
│   │   ├── event.model.js
│   │   ├── eventRegistration.model.js
│   │   └── confirmationToken.model.js
│   │
│   ├── repositories/         # Acceso a datos (CRUD)
│   │   ├── event.repository.js
│   │   └── user.repository.js
│   │
│   ├── services/             # Lógica de negocio
│   │   ├── event.service.js
│   │   └── auth.service.js
│   │
│   ├── controllers/          # Manejo de peticiones HTTP
│   │   ├── event.controller.js
│   │   └── auth.controller.js
│   │
│   ├── middlewares/          # Middlewares personalizados
│   │   ├── auth.middleware.js
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   │
│   ├── routes/               # Definición de rutas
│   │   ├── index.js          # Router principal
│   │   ├── auth.routes.js
│   │   └── event.routes.js
│   │
│   ├── utils/                # Utilidades
│   │   └── jwt.util.js       # Funciones para JWT
│   │
│   └── app.js                # Configuración de Express
│
├── server.js                 # Punto de entrada
├── .env                      # Variables de entorno
├── .env.example              # Plantilla de variables
├── .gitignore
├── package.json
└── README.md
```

---

## 3. CONFIGURACIÓN INICIAL

### 🔐 Archivo `.env`

```env
# Base de datos SQL Server
DB_HOST=DESKTOP-HECB7G0
DB_USER=sa
DB_PASSWORD=Pass123
DB_NAME=events_db
DB_PORT=1433

# Servidor
PORT=3000
NODE_ENV=development

# JWT (Generar con: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=92af0cd65715ac0c8a77eab101863e2f304c1113ddeb426d3d77e634b0cce56b6a43e9155c88ca455340b23a35bd81b4db64a4f023460d2a005110d4ebf72ced
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
JWT_ISSUER=event-directory-api
JWT_AUDIENCE=event-directory-app

# Email (Nodemailer)
EMAIL_SERVICE=gmail
EMAIL_USER=tu.correo@gmail.com
EMAIL_PASS=tu_password_app
EMAIL_FROM=noreply@eventdirectory.com

# CORS
CORS_ORIGIN=*
```

### 📝 Scripts en `package.json`

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  }
}
```

### ▶️ Comandos de ejecución

```bash
# Desarrollo (auto-reload)
npm run dev

# Producción
npm start
```

---

## 4. ARQUITECTURA CSR

### 🏗️ Patrón Controller-Service-Repository

```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │ HTTP Request
       ▼
┌─────────────────┐
│   Controller    │ → Maneja peticiones HTTP (req/res)
└────────┬────────┘   Valida entrada, envía respuestas
         │
         ▼
┌─────────────────┐
│    Service      │ → Lógica de negocio
└────────┬────────┘   Validaciones, reglas, permisos
         │
         ▼
┌─────────────────┐
│   Repository    │ → Acceso a datos (CRUD)
└────────┬────────┘   Queries a la base de datos
         │
         ▼
┌─────────────────┐
│     Model       │ → Definición de tabla
└────────┬────────┘   Estructura de datos
         │
         ▼
┌─────────────────┐
│    Database     │ → SQL Server
└─────────────────┘
```

### 📌 Responsabilidades de cada capa

| Capa | Responsabilidad | Ejemplo |
|------|----------------|---------|
| **Controller** | Maneja HTTP (req/res), códigos de estado | `res.status(200).json(...)` |
| **Service** | Lógica de negocio, validaciones, permisos | Validar que el usuario sea el creador |
| **Repository** | Acceso a datos, queries SQL | `findAll()`, `create()`, `update()` |
| **Model** | Definición de estructura de tabla | Campos, tipos, validaciones |

### ✅ Ventajas del patrón CSR

- ✅ **Separación de responsabilidades** - Cada capa tiene un propósito claro
- ✅ **Reutilización** - Servicios y repositories pueden usarse en múltiples endpoints
- ✅ **Testeable** - Fácil hacer unit tests de cada capa
- ✅ **Mantenible** - Cambios en BD solo afectan repositories
- ✅ **Escalable** - Agregar funcionalidad sin duplicar código

---

## 5. MODELOS Y RELACIONES

### 📊 Diagrama de base de datos

```
┌─────────────┐
│    User     │
│─────────────│
│ id          │──┐
│ name        │  │
│ email       │  │ 1:N (creador)
│ password    │  │
│ role        │  │
└─────────────┘  │
                 │
                 ▼
              ┌─────────────┐      ┌──────────────┐
              │   Event     │──────│   Category   │
              │─────────────│ N:1  │──────────────│
              │ id          │      │ id           │
              │ title       │      │ name         │
              │ description │      │ slug         │
              │ categoryId  │◄─────│ color        │
              │ createdBy   │      └──────────────┘
              │ maxCapacity │
              │ startDate   │
              └──────┬──────┘
                     │ 1:N
                     ▼
        ┌──────────────────────┐
        │ EventRegistration    │
        │──────────────────────│
        │ id                   │
        │ eventId              │
        │ userId (opcional)    │
        │ attendeeName         │
        │ attendeeEmail        │
        │ isConfirmed          │
        └──────────────────────┘
```

### 📝 Modelos implementados

| Modelo | Descripción | Campos principales |
|--------|-------------|-------------------|
| **User** | Usuarios del sistema | name, email, password, role, isActive |
| **Category** | Categorías de eventos | name, slug, description, color, icon |
| **Event** | Eventos publicados | title, description, categoryId, createdBy, maxCapacity |
| **EventRegistration** | Registros de asistencia | eventId, userId, attendeeName, isConfirmed |
| **ConfirmationToken** | Tokens de confirmación | token, type, expiresAt, userId |

### 🔗 Relaciones entre modelos

```javascript
// Category → Event (1:N)
Category.hasMany(Event, { foreignKey: 'categoryId', as: 'events' });
Event.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// User → Event (1:N - como creador)
User.hasMany(Event, { foreignKey: 'createdBy', as: 'createdEvents' });
Event.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Event → EventRegistration (1:N)
Event.hasMany(EventRegistration, { foreignKey: 'eventId', as: 'registrations' });
EventRegistration.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// User → EventRegistration (1:N - opcional)
User.hasMany(EventRegistration, { foreignKey: 'userId', as: 'eventRegistrations' });
EventRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });
```

---

## 6. AUTENTICACIÓN JWT

### 🔐 ¿Qué es JWT?

**JSON Web Token** - Token firmado digitalmente que contiene información del usuario.

```
Header.Payload.Signature
```

### 🔑 Generar JWT_SECRET seguro

```bash
# Método 1: Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Método 2: PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | % {[char]$_})
```

### 📋 Flujo de autenticación

```
1. Usuario → POST /api/v1/auth/login { email, password }
2. Servidor verifica credenciales
3. Servidor genera JWT firmado
4. Servidor responde: { accessToken, refreshToken, user }
5. Cliente guarda token (localStorage/cookie)
6. Cliente envía token en cada petición:
   Authorization: Bearer <token>
7. Servidor verifica token en middleware
8. Si es válido → req.user tiene datos del usuario
```

### 🛡️ Configuración de tiempos

```env
JWT_EXPIRES_IN=24h          # Access token (recomendado: 15m - 24h)
JWT_REFRESH_EXPIRES_IN=7d   # Refresh token (recomendado: 7d - 30d)
```

**Valores válidos:** `15m`, `1h`, `24h`, `7d`, `30d`, `90d`

---

## 7. MIDDLEWARES

### 🔧 Middlewares implementados

| Middleware | Ubicación | Propósito |
|------------|-----------|-----------|
| `verifyToken` | auth.middleware.js | Autenticación obligatoria con JWT |
| `checkRole(...)` | auth.middleware.js | Verificar roles específicos |
| `requireEmailVerification` | auth.middleware.js | Requiere email verificado |
| `optionalAuth` | auth.middleware.js | Autenticación opcional |
| `errorHandler` | errorHandler.js | Manejo global de errores |
| `notFound` | notFound.js | Manejo de rutas 404 |

### 💡 Ejemplos de uso

```javascript
// 1. Ruta pública (sin auth)
router.get('/events', eventController.getAllEvents);

// 2. Ruta protegida (requiere auth)
router.post('/events', verifyToken, eventController.createEvent);

// 3. Solo admin y organizadores
router.delete('/events/:id', 
  verifyToken, 
  checkRole('admin', 'organizer'), 
  eventController.deleteEvent
);

// 4. Requiere email verificado
router.post('/events/:id/register', 
  verifyToken, 
  requireEmailVerification, 
  registrationController.register
);

// 5. Auth opcional (cambia comportamiento si está autenticado)
router.get('/events', optionalAuth, eventController.getAllEvents);
```

---

## 8. ENDPOINTS DISPONIBLES

### 🌐 Base URL

```
http://localhost:3000/api/v1
```

### 📍 Autenticación (`/auth`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ No | Registrar nuevo usuario |
| POST | `/auth/login` | ❌ No | Iniciar sesión (devuelve JWT) |
| GET | `/auth/profile` | ✅ Sí | Obtener perfil del usuario autenticado |
| PUT | `/auth/profile` | ✅ Sí | Actualizar perfil |
| POST | `/auth/forgot-password` | ❌ No | Solicitar recuperación de contraseña |
| POST | `/auth/reset-password` | ❌ No | Restablecer contraseña |

### 📍 Eventos (`/events`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/events` | ❌ No | Listar eventos con filtros y paginación |
| GET | `/events/:id` | ❌ No | Ver detalles de un evento |
| POST | `/events` | ✅ Sí | Crear nuevo evento |
| PUT | `/events/:id` | ✅ Sí | Actualizar evento (solo creador/admin) |
| DELETE | `/events/:id` | ✅ Sí | Eliminar evento (solo creador/admin) |

### 🔍 Filtros en GET /events

```
?page=1                  # Página (default: 1)
?limit=10                # Eventos por página (default: 10)
?categoryId=1            # Filtrar por categoría
?search=tech             # Buscar en título/descripción
?status=published        # Filtrar por estado
?startDate=2025-01-01    # Eventos desde esta fecha
?endDate=2025-12-31      # Eventos hasta esta fecha
```

### 📝 Ejemplos de peticiones

#### Registro de usuario

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@example.com",
    "password": "Password123",
    "phone": "6641234567"
  }'
```

#### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "Password123"
  }'
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

#### Acceder a ruta protegida

```bash
curl -X GET http://localhost:3000/api/v1/auth/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### Crear evento

```bash
curl -X POST http://localhost:3000/api/v1/events \
  -H "Authorization: Bearer <tu_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Conferencia Tech 2025",
    "description": "Evento de tecnología",
    "categoryId": 1,
    "maxCapacity": 100,
    "startDate": "2025-06-15T10:00:00",
    "endDate": "2025-06-15T18:00:00",
    "location": "Centro de Convenciones"
  }'
```

---

## 9. COMANDOS ÚTILES

### 🚀 Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo (auto-reload)
npm run dev

# Ejecutar en producción
npm start

# Generar JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 🗄️ Base de datos

```sql
-- Crear base de datos
CREATE DATABASE events_db;

-- Ver tablas creadas
USE events_db;
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';

-- Ver registros de usuarios
SELECT id, name, email, role, isActive FROM users;

-- Ver eventos
SELECT id, title, status, maxCapacity, availableSpots FROM events;
```

### 🧪 Testing con cURL

```bash
# Health check
curl http://localhost:3000/api/v1/health

# Listar eventos
curl http://localhost:3000/api/v1/events

# Ver evento específico
curl http://localhost:3000/api/v1/events/1

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123"}'
```

### 🔍 Debugging

```bash
# Ver logs en tiempo real con nodemon
npm run dev

# Ver variables de entorno cargadas
node -e "require('dotenv').config(); console.log(process.env.JWT_SECRET)"

# Verificar conexión a SQL Server
node -e "const db = require('./src/models'); db.sequelize.authenticate().then(() => console.log('✅ Conectado')).catch(e => console.error('❌', e))"
```

---

## 📚 RECURSOS ADICIONALES

### 📖 Documentación oficial

- [Express.js](https://expressjs.com/)
- [Sequelize ORM](https://sequelize.org/)
- [JWT](https://jwt.io/)
- [Bcrypt](https://www.npmjs.com/package/bcrypt)

### 🎓 Mejores prácticas

1. ✅ Nunca subir `.env` a GitHub (agregar a `.gitignore`)
2. ✅ Usar diferentes `JWT_SECRET` en desarrollo y producción
3. ✅ Hash de contraseñas con bcrypt (nunca texto plano)
4. ✅ Validar entrada del usuario en controllers
5. ✅ Usar migrations en producción (no `sync()`)
6. ✅ Implementar rate limiting en producción
7. ✅ Agregar logs estructurados (Winston/Morgan)
8. ✅ Implementar validación con Joi o express-validator

### 🔐 Seguridad

```bash
# Instalar helmet (ya instalado)
npm install helmet

# Instalar rate limiting
npm install express-rate-limit

# Instalar validación
npm install joi
# o
npm install express-validator
```

---

## 📞 CONTACTO Y SOPORTE

- **Proyecto:** Event Directory API
- **Versión:** 1.0.0
- **Fecha:** Noviembre 2025

---

**✨ ¡Listo para desarrollar!**