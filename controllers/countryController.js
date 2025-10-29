// controllers/countryController.js
// All endpoints and business logic. Written plainly and defensively.

import axios from "axios";
import { sequelize } from "../config/db.js";
import CountryModel from "../models/Country.js";
import MetaModel from "../models/Meta.js";
import { generateSummaryImage } from "../utils/image.js";
import fs from "fs";
import path from "path";
import { Op } from "sequelize";

const Country = CountryModel(sequelize);
const Meta = MetaModel(sequelize);

const API_TIMEOUT = process.env.API_TIMEOUT
  ? Number(process.env.API_TIMEOUT)
  : 10000;

// tiny helper for multiplier 1000..2000
function randomMultiplier() {
  return Math.random() * 1000 + 1000;
}

// Fetch helper that throws a meaningful error with name tag
async function fetchWithTimeout(url, name) {
  try {
    const res = await axios.get(url, { timeout: API_TIMEOUT });
    return res.data;
  } catch (err) {
    const e = new Error(`Could not fetch data from ${name}`);
    e.source = name;
    throw e;
  }
}

/**
 * POST /countries/refresh
 * - Fetch countries and exchange rates
 * - Upsert into DB inside a transaction
 * - If external fetch fails: return 503 and do not change DB
 * - After commit, generate summary image
 */
export async function refresh(req, res) {
  console.log("/countries/refresh called");

  //Fetch external APIs first
  let countriesData;
  let ratesData;
  try {
    countriesData = await fetchWithTimeout(
      "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies",
      "Rest Countries API"
    );
    ratesData = await fetchWithTimeout(
      "https://open.er-api.com/v6/latest/USD",
      "Exchange Rates API"
    );
  } catch (err) {
    console.error(" External API fetch failed:", err.message || err);
    return res.status(503).json({
      error: "External data source unavailable",
      details: err.message || err.source || "Unknown",
    });
  }

  const ratesMap = ratesData?.rates || {};

  //Start DB transaction and upsert data
  const t = await sequelize.transaction();
  try {
    for (const c of countriesData) {
      const name = (c.name || "").trim();
      if (!name || c.population == null) continue; // skip invalid records

      const currencyCode =
        Array.isArray(c.currencies) && c.currencies[0]?.code
          ? c.currencies[0].code
          : null;

      let exchange_rate = null;
      let estimated_gdp = null;

      if (!currencyCode) {
        exchange_rate = null;
        estimated_gdp = 0;
      } else {
        const rate = ratesMap[currencyCode];
        if (rate === undefined) {
          exchange_rate = null;
          estimated_gdp = null;
        } else {
          exchange_rate = Number(rate);
          estimated_gdp =
            (Number(c.population) * randomMultiplier()) / exchange_rate;
        }
      }

      const record = {
        name,
        capital: c.capital || null,
        region: c.region || null,
        population: Number(c.population) || 0,
        currency_code: currencyCode,
        exchange_rate,
        estimated_gdp,
        flag_url: c.flag || null,
        last_refreshed_at: new Date().toISOString(),
      };

      // case-insensitive match by name
      const existing = await Country.findOne({
        where: sequelize.where(
          sequelize.fn("lower", sequelize.col("name")),
          name.toLowerCase()
        ),
        transaction: t,
      });

      if (existing) {
        await existing.update(record, { transaction: t });
      } else {
        await Country.create(record, { transaction: t });
      }
    }

    // update meta
    const now = new Date().toISOString();
    await Meta.upsert(
      { key: "last_refreshed_at", value: now },
      { transaction: t }
    );

    // commit DB changes first
    await t.commit();
    console.log("DB commit successful");

    // Try to generate image — if image generation fails we log it but DO NOT rollback DB
    let imagePath = null;
    try {
      const topRows = await Country.findAll({
        where: { estimated_gdp: { [Op.ne]: null } },

        order: [[sequelize.literal("estimated_gdp"), "DESC"]],
        limit: 5,
      });
      const topCountries = topRows.map((r) => ({
        name: r.name,
        estimated_gdp: r.estimated_gdp,
      }));
      const total = await Country.count();

      // call image util (this may throw, so we wrap in try/catch)
      imagePath = await generateSummaryImage({
        total,
        topCountries,
        timestamp: now,
      });
      console.log("🖼 Image generated:", imagePath);
    } catch (imgErr) {
      // Don't rollback DB — just warn and continue
      console.warn(
        "⚠️ Summary image generation failed (DB is already saved):",
        imgErr.message || imgErr
      );
    }

    // Successful response (DB is saved even if image failed)
    return res.status(200).json({
      message: "Countries data refreshed successfully",
      total_countries: await Country.count(),
      last_refreshed_at: now,
      image: imagePath ? "/countries/image" : null,
    });
  } catch (err) {
    // if transaction still active, rollback
    try {
      if (t && !t.finished) await t.rollback();
    } catch (rbErr) {
      console.error("Error during rollback:", rbErr.message || rbErr);
    }
    console.error("Refresh failed:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * GET /countries
 * Supports ?region=&currency=&sort=gdp_desc|gdp_asc
 */
export async function getCountries(req, res) {
  try {
    const { region, currency, sort } = req.query;
    const where = {};
    if (region) where.region = region;
    if (currency) where.currency_code = currency;

    let order = [];
    if (sort === "gdp_desc")
      order = [[sequelize.literal("estimated_gdp"), "DESC"]];
    else if (sort === "gdp_asc")
      order = [[sequelize.literal("estimated_gdp"), "ASC"]];

    const rows = await Country.findAll({ where, order });
    // map to plain json
    const data = rows.map((r) => r.toJSON());
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * GET /countries/:name
 */
export async function getCountry(req, res) {
  try {
    const name = req.params.name;
    const record = await Country.findOne({
      where: sequelize.where(
        sequelize.fn("lower", sequelize.col("name")),
        name.toLowerCase()
      ),
    });
    if (!record) return res.status(404).json({ error: "Country not found" });
    return res.json(record.toJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * DELETE /countries/:name
 */
export async function deleteCountry(req, res) {
  try {
    const name = req.params.name;
    const record = await Country.findOne({
      where: sequelize.where(
        sequelize.fn("lower", sequelize.col("name")),
        name.toLowerCase()
      ),
    });
    if (!record) return res.status(404).json({ error: "Country not found" });
    await record.destroy();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * GET /status
 */
export async function status(req, res) {
  try {
    const total = await Country.count();
    const meta = await Meta.findByPk("last_refreshed_at");
    return res.json({
      total_countries: total,
      last_refreshed_at: meta ? meta.value : null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * GET /countries/image
 */
export async function image(req, res) {
  try {
    const imgPath = path.join(process.cwd(), "cache", "summary.png");
    if (!fs.existsSync(imgPath)) {
      return res.status(404).json({ error: "Summary image not found" });
    }
    return res.sendFile(imgPath);
  } catch (err) {
    console.error("Error serving image:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
