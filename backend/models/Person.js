const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define("Person", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  family: { type: DataTypes.STRING(255), allowNull: false },
  jub: { type: DataTypes.STRING(255), allowNull: true },
  hire_date: { type: DataTypes.DATEONLY, allowNull: true }
}, { tableName: "persons", timestamps: false });
