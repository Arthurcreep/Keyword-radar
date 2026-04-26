const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Seed = sequelize.define('Seed', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  value: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  niche: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

module.exports = Seed;
