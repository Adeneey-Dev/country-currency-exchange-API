import pool from "./config/db.js";

(async function testDB() {
  try {
    // Proper syntax that works on all MySQL servers
    const [rows] = await pool.query("SELECT NOW() AS `current_time`;");
    console.log(" Database connected successfully!");
    console.log(rows);
  } catch (error) {
    console.error(" Database connection failed:", error.message);
  }
})();
