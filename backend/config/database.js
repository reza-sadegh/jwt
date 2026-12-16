const { Sequelize } = require("sequelize");

for (const key of ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD"]) {
    if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);
}

module.exports = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    define: { freezeTableName: true, timestamps: true },
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
});