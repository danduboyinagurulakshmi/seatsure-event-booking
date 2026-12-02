
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  holdSeats,
  confirmBooking,
  cancelBooking,
  getMyBookings
} from "../controllers/bookingController.js";

const router = express.Router();

router.post("/hold", authMiddleware, holdSeats);

router.post("/:id/confirm", authMiddleware, confirmBooking);

router.delete("/:id/cancel", authMiddleware, cancelBooking);

router.get("/my-bookings", authMiddleware, getMyBookings);

export default router;
