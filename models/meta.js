// Tiny key-value store for global metadata (last_refreshed_at)

import { DataTypes } from "sequelize";

export default (sequelize) => {
  return sequelize.define(
    "Meta",
    {
      key: { type: DataTypes.STRING, primaryKey: true },
      value: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "meta",
      timestamps: false,
    }
  );
};
