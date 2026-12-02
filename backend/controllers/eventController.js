
import pool from "../config/db.js";

// CREATE EVENT
export const createEvent = async (req, res) => {
  try {
    const { title, description, venue, event_date, capacity } = req.body;

    if (!title?.trim() || !venue?.trim() || !event_date || capacity === undefined) {
      return res.status(400).json({
        message: "Title, venue, date and capacity are required."
      });
    }

    const parsedDate = new Date(event_date);

    if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
      return res.status(400).json({
        message: "Event date must be a valid future date."
      });
    }

    const seats = Number(capacity);

    if (!Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({
        message: "Capacity must be a positive whole number."
      });
    }

    const result = await pool.query(
      `INSERT INTO events
       (title, description, venue, event_date, capacity, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description || null,
        venue.trim(),
        parsedDate,
        seats,
        req.user.userId
      ]
    );

    res.status(201).json({
      message: "Event created successfully!",
      event: result.rows[0]
    });

  } catch (error) {
    console.error("Create event error:", error.message);
    res.status(500).json({
      message: "Server error."
    });
  }
};


// EXPIRE OLD SEAT HOLDS
const expireOldHolds = async () => {
  await pool.query(
    `UPDATE bookings
     SET status = 'expired'
     WHERE status = 'held'
     AND hold_expires_at <= CURRENT_TIMESTAMP`
  );
};


// GET ALL EVENTS WITH LIVE AVAILABILITY
export const getAllEvents = async (req, res) => {
  try {
    await expireOldHolds();

    const result = await pool.query(
      `SELECT
         e.*,

         COALESCE(SUM(
           CASE
             WHEN b.status = 'confirmed'
             THEN b.seats
             ELSE 0
           END
         ), 0)::int AS confirmed_seats,

         COALESCE(SUM(
           CASE
             WHEN b.status = 'held'
              AND b.hold_expires_at > CURRENT_TIMESTAMP
             THEN b.seats
             ELSE 0
           END
         ), 0)::int AS held_seats,

         (
           e.capacity -
           COALESCE(SUM(
             CASE
               WHEN b.status = 'confirmed'
               THEN b.seats

               WHEN b.status = 'held'
                AND b.hold_expires_at > CURRENT_TIMESTAMP
               THEN b.seats

               ELSE 0
             END
           ), 0)
         )::int AS available_seats

       FROM events e
       LEFT JOIN bookings b ON b.event_id = e.id
       GROUP BY e.id
       ORDER BY e.event_date ASC`
    );

    res.status(200).json({
      count: result.rows.length,
      events: result.rows
    });

  } catch (error) {
    console.error("Get events error:", error.message);
    res.status(500).json({
      message: "Server error."
    });
  }
};


// GET SINGLE EVENT WITH LIVE AVAILABILITY
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        message: "Invalid event ID."
      });
    }

    await expireOldHolds();

    const result = await pool.query(
      `SELECT
         e.*,

         COALESCE(SUM(
           CASE
             WHEN b.status = 'confirmed'
             THEN b.seats
             ELSE 0
           END
         ), 0)::int AS confirmed_seats,

         COALESCE(SUM(
           CASE
             WHEN b.status = 'held'
              AND b.hold_expires_at > CURRENT_TIMESTAMP
             THEN b.seats
             ELSE 0
           END
         ), 0)::int AS held_seats,

         (
           e.capacity -
           COALESCE(SUM(
             CASE
               WHEN b.status = 'confirmed'
               THEN b.seats

               WHEN b.status = 'held'
                AND b.hold_expires_at > CURRENT_TIMESTAMP
               THEN b.seats

               ELSE 0
             END
           ), 0)
         )::int AS available_seats

       FROM events e
       LEFT JOIN bookings b ON b.event_id = e.id
       WHERE e.id = $1
       GROUP BY e.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found."
      });
    }

    res.status(200).json({
      event: result.rows[0]
    });

  } catch (error) {
    console.error("Get event error:", error.message);
    res.status(500).json({
      message: "Server error."
    });
  }
};
