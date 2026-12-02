
import pool from "../config/db.js";

// CREATE TEMPORARY SEAT HOLD
export const holdSeats = async (req, res) => {
  const client = await pool.connect();

  try {
    const { event_id, seats } = req.body;
    const user_id = req.user.userId;

    if (
      !Number.isInteger(event_id) ||
      !Number.isInteger(seats) ||
      seats <= 0
    ) {
      return res.status(400).json({
        message: "Valid event ID and seat quantity are required."
      });
    }

    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT id, capacity FROM events WHERE id = $1 FOR UPDATE",
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Event not found." });
    }

    const capacity = eventResult.rows[0].capacity;

    // Expire old holds for this event.
    await client.query(
      `UPDATE bookings
       SET status = 'expired'
       WHERE event_id = $1
         AND status = 'held'
         AND hold_expires_at <= CURRENT_TIMESTAMP`,
      [event_id]
    );

    const inventoryResult = await client.query(
      `SELECT COALESCE(SUM(seats), 0)::int AS reserved
       FROM bookings
       WHERE event_id = $1
         AND (
           status = 'confirmed'
           OR (status = 'held' AND hold_expires_at > CURRENT_TIMESTAMP)
         )`,
      [event_id]
    );

    const reserved = inventoryResult.rows[0].reserved;
    const available = capacity - reserved;

    if (seats > available) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Not enough seats available.",
        available_seats: available
      });
    }

    const bookingResult = await client.query(
      `INSERT INTO bookings
       (user_id, event_id, seats, status, hold_expires_at)
       VALUES ($1, $2, $3, 'held', CURRENT_TIMESTAMP + INTERVAL '5 minutes')
       RETURNING *`,
      [user_id, event_id, seats]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Seats held for 5 minutes.",
      booking: bookingResult.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seat hold error:", error.message);
    res.status(500).json({ message: "Server error." });

  } finally {
    client.release();
  }
};

export const confirmBooking = async (req, res) => {
  const client = await pool.connect();

  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.userId;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        message: "Invalid booking ID."
      });
    }

    if (
      typeof idempotencyKey !== "string" ||
      idempotencyKey.trim().length < 8 ||
      idempotencyKey.length > 255
    ) {
      return res.status(400).json({
        message: "A valid Idempotency-Key header is required."
      });
    }

    await client.query("BEGIN");

    const result = await client.query(
      `SELECT * FROM bookings
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [bookingId, userId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Booking not found."
      });
    }

    const booking = result.rows[0];

    // Repeated confirmation with the same key is safe.
    if (booking.status === "confirmed") {
      if (booking.idempotency_key === idempotencyKey) {
        await client.query("COMMIT");
        return res.status(200).json({
          message: "Booking already confirmed.",
          booking
        });
      }

      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Booking has already been confirmed."
      });
    }

    if (booking.status !== "held") {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: `Booking cannot be confirmed. Current status: ${booking.status}`
      });
    }

    if (new Date(booking.hold_expires_at) <= new Date()) {
      await client.query(
        "UPDATE bookings SET status = 'expired' WHERE id = $1",
        [bookingId]
      );

      await client.query("COMMIT");

      return res.status(410).json({
        message: "Your seat hold has expired. Please book again."
      });
    }

    const confirmed = await client.query(
      `UPDATE bookings
       SET status = 'confirmed',
           idempotency_key = $1
       WHERE id = $2
       RETURNING *`,
      [idempotencyKey, bookingId]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Booking confirmed successfully!",
      booking: confirmed.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        message: "This idempotency key has already been used."
      });
    }

    console.error("Confirmation error:", error.message);

    return res.status(500).json({
      message: "Server error."
    });

  } finally {
    client.release();
  }
};

// CANCEL BOOKING
export const cancelBooking = async (req, res) => {
  const client = await pool.connect();

  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        message: "Invalid booking ID."
      });
    }

    await client.query("BEGIN");

    const result = await client.query(
      `SELECT * FROM bookings
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [bookingId, userId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Booking not found."
      });
    }

    const booking = result.rows[0];

    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Booking is already cancelled."
      });
    }

    if (booking.status === "expired") {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "This booking has expired."
      });
    }

    if (
      booking.status === "held" &&
      new Date(booking.hold_expires_at) <= new Date()
    ) {
      await client.query(
        "UPDATE bookings SET status = 'expired' WHERE id = $1",
        [bookingId]
      );

      await client.query("COMMIT");

      return res.status(200).json({
        message: "The hold had expired."
      });
    }

    const updated = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query("COMMIT");

    res.status(200).json({
      message: "Booking cancelled successfully!",
      booking: updated.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Cancellation error:", error.message);

    res.status(500).json({
      message: "Server error."
    });

  } finally {
    client.release();
  }
};


// GET MY BOOKINGS
export const getMyBookings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
         b.id AS booking_id,
         b.event_id,
         b.seats,
         b.status,
         b.hold_expires_at,
         b.created_at,
         e.title AS event_title,
         e.venue,
         e.event_date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );

    res.status(200).json({
      count: result.rows.length,
      bookings: result.rows
    });

  } catch (error) {
    console.error("My bookings error:", error.message);

    res.status(500).json({
      message: "Server error."
    });
  }
};
