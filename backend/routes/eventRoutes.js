
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createEvent,
  getAllEvents,
  getEventById
} from "../controllers/eventController.js";

const router = express.Router();

router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", authMiddleware, createEvent);

export default router;
