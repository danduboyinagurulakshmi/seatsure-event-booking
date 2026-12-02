
import pool from "./config/db.js";

async function testDatabase() {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database"
    );

    console.log("Database connected successfully!");
    console.log("Database:", result.rows[0].database);
  } catch (error) {
    console.error("Connection failed:", error.message);
  } finally {
    await pool.end();
  }
}

testDatabase();
