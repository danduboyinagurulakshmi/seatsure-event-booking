import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import pool from "./config/db.js";
dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to SeatSure API!",
    status: "Running successfully"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`SeatSure server running on port ${PORT}`);
});

// AUTOMATICALLY EXPIRE OLD SEAT HOLDS
const expireOldHolds = async () => {
  try {
    await pool.query(
      `UPDATE bookings
       SET status = 'expired'
       WHERE status = 'held'
       AND hold_expires_at <= CURRENT_TIMESTAMP`
    );
  } catch (error) {
    console.error("Hold expiry error:", error.message);
  }
};

expireOldHolds();

// Check for expired holds every 30 seconds.
setInterval(expireOldHolds, 30000);
