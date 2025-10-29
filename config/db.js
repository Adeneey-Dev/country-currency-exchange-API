
// Setup Sequelize for MySQL - simple, explicit, and reliable.

import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    dialect: "mysql",
    logging: false,
    dialectOptions: {
      // Many managed MySQL providers require TLS; allowing non-strict here.
      // If your provider demands stricter TLS, configure properly.
      ssl: { rejectUnauthorized: false }
    },
    pool: { max: 10, min: 0, idle: 10000 }
  }
);

async function init() {
  await sequelize.authenticate();
}

export { sequelize, init };
