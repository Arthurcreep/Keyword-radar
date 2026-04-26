const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Keyword = sequelize.define('Keyword', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  query: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  niche: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  source: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'google_suggest',
  },
  commercialScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  competitionScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  opportunityScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

module.exports = Keyword;
