// index.js - app entry
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { init, sequelize } from "./config/db.js";
import CountryModel from "./models/country.js";
import MetaModel from "./models/meta.js";
import countryRoutes from "./routes/countryRoutes.js";

const app = express();
app.use(express.json());

// attach models
CountryModel(sequelize);
MetaModel(sequelize);

(async () => {
  try {
    await init();
    // Sync models (for this task it's fine - creates tables if not existing)
    await sequelize.sync();
    console.log("Database synced.");

    // routes
    app.use("/", countryRoutes);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start app:", err);
    process.exit(1);
  }
})();
