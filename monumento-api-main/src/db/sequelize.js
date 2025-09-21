// ./src/db/sequelize.js
const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

// Variables d'env (avec valeurs par défaut adaptées à ton Docker sur 3307)
const {
  DB_HOST = '127.0.0.1',
  DB_PORT = '3307',
  DB_NAME = 'monumento',
  DB_USER = 'root',
  DB_PASSWORD = 'monumento',
  DB_DIALECT = 'mysql',
} = process.env;


const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: DB_DIALECT,
  logging: false, 
});


sequelize.authenticate()
  .then(() => {
    console.log(`[DB] Connected to ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
  })
  .catch(err => {
    console.error('[DB] Connection error:', err.message);
  });

const MonumentModel = require('../models/monument')(sequelize, DataTypes);
const UserModel = require('../models/user')(sequelize, DataTypes);
const AnecdoteModel = require('../models/anecdote')(sequelize, DataTypes);
const FavoriteModel = require('../models/favorite')(sequelize, DataTypes);

MonumentModel.hasMany(AnecdoteModel, { foreignKey: 'monument_id', as: 'anecdotes' });
AnecdoteModel.belongsTo(MonumentModel, { foreignKey: 'monument_id', as: 'monument' });

UserModel.belongsToMany(MonumentModel, {
  through: FavoriteModel,
  foreignKey: 'userId',
  otherKey: 'monumentId',
  as: 'favoriteMonuments',
});

MonumentModel.belongsToMany(UserModel, {
  through: FavoriteModel,
  foreignKey: 'monumentId',
  otherKey: 'userId',
  as: 'usersWhoFavorited',
});


FavoriteModel.belongsTo(MonumentModel, { foreignKey: 'monumentId', onDelete: 'CASCADE' });
FavoriteModel.belongsTo(UserModel, { foreignKey: 'userId', onDelete: 'CASCADE' });
MonumentModel.hasMany(FavoriteModel, { foreignKey: 'monumentId', onDelete: 'CASCADE' });
UserModel.hasMany(FavoriteModel, { foreignKey: 'userId', onDelete: 'CASCADE' });


const initDb = async () => {
  return sequelize.sync()
    .then(() => {
      console.log('[DB] Models synchronized.');
    })
    .catch((error) => {
      console.error('[DB] Sync error:', error);
    });
};

module.exports = {
  initDb,
  MonumentModel,
  UserModel,
  AnecdoteModel,
  FavoriteModel,
  sequelize,
};
