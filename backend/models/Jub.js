const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define("Jub", {
  ld: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  jub: { type: DataTypes.STRING(10), allowNull: true }
}, { tableName: "jubs", timestamps: false });
