const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Person = sequelize.define('Person', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  family: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  jub: { // همان ستون شغلی که مشخص کرده‌اید
    type: DataTypes.STRING,
    allowNull: true,
  },
  hire_date: {
    type: DataTypes.DATEONLY, // فقط تاریخ (YYYY-MM-DD)
    allowNull: true,
  }
}, {
  tableName: 'persons', // متصل به جدول دقیق persons در دیتابیس
  timestamps: false     // اگر ستون‌های created_at / updated_at ندارید
});

module.exports = Person;