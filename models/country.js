import { DataTypes } from "sequelize";

export default (sequelize) => {
  return sequelize.define(
    "Country",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING, allowNull: false, unique: true },
      capital: { type: DataTypes.STRING, allowNull: true },
      region: { type: DataTypes.STRING, allowNull: true },
      population: { type: DataTypes.BIGINT, allowNull: false },
      currency_code: { type: DataTypes.STRING, allowNull: false },
      exchange_rate: { type: DataTypes.DOUBLE, allowNull: false},
      estimated_gdp: { type: DataTypes.DOUBLE, allowNull: true },
      flag_url: { type: DataTypes.STRING, allowNull: true },
      last_refreshed_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "countries",
      timestamps: false
    }
  );
};
