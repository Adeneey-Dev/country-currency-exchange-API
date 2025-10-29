// routes/countryRoutes.js
import express from "express";
import * as ctrl from "../controllers/countryController.js";

const router = express.Router();

router.post("/countries/refresh", ctrl.refresh);
router.get("/countries", ctrl.getCountries);
router.get("/countries/image", ctrl.image);
router.get("/countries/:name", ctrl.getCountry);
router.delete("/countries/:name", ctrl.deleteCountry);
router.get("/status", ctrl.status);

export default router;
