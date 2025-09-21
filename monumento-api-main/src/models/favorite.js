module.exports = (sequelize, DataTypes) => {
  const Favorite = sequelize.define('Favorite', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    monumentId: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'favorites',
    timestamps: false,
    indexes: [{ unique: true, fields: ['userId', 'monumentId'] }],
  });
  return Favorite;
};
