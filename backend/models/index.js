const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const dialect = process.env.DB_DIALECT || 'mysql';
let sequelize;

if (dialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: false,
  });
} else {
  sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect,
    logging: false,
  });
}

const UserModel = require('./User');
const StoreModel = require('./Store');
const RatingModel = require('./Rating');

let User, Store, Rating;

function initModels() {
  User = UserModel(sequelize, DataTypes);
  Store = StoreModel(sequelize, DataTypes);
  Rating = RatingModel(sequelize, DataTypes);

  User.hasMany(Store, { foreignKey: 'ownerId', as: 'stores' });
  Store.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

  User.belongsToMany(Store, { through: Rating, foreignKey: 'userId', otherKey: 'storeId', as: 'ratedStores' });
  Store.belongsToMany(User, { through: Rating, foreignKey: 'storeId', otherKey: 'userId', as: 'raters' });

  Rating.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Rating.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });
  User.hasMany(Rating, { foreignKey: 'userId', as: 'ratings' });
  Store.hasMany(Rating, { foreignKey: 'storeId', as: 'ratings' });
}

module.exports = {
  sequelize,
  DataTypes,
  initModels,
  get Models() {
    return { User, Store, Rating };
  },
};
