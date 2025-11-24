const sequelize = require('./db.config');

async function initializeDatabase(app) {
  try {
    await sequelize.authenticate();
    console.log("✅ Conexión a SQL Server exitosa.");
    await sequelize.sync(); // crea tablas si no existen
    console.log("✅ Modelos sincronizados con la base de datos.");
    return true;
  } catch (error) {
    console.error("❌ Error de base de datos:", error.message);
    return false;
  }
}

async function closeDatabase() {
  try {
    await sequelize.close();
    console.log("🔌 Conexión a la base cerrada.");
  } catch (error) {
    console.error("❌ Error cerrando la base:", error.message);
  }
}

module.exports = { initializeDatabase, closeDatabase };
