const sequelize = require('../config/database');

const Seed = require('./Seed');
const Keyword = require('./Keyword');

Seed.hasMany(Keyword, {
  foreignKey: 'seedId',
  onDelete: 'CASCADE',
});

Keyword.belongsTo(Seed, {
  foreignKey: 'seedId',
});

module.exports = {
  sequelize,
  Seed,
  Keyword,
};
