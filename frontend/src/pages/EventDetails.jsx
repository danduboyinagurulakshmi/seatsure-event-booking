
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CalendarDays, MapPin, Users, Ticket, Minus, Plus } from "lucide-react";
import api from "../services/api";

export default function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState(1);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEvent = async () => {
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data.event);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load event.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const holdSeats = async () => {
    if (!localStorage.getItem("token")) {
      window.location.href = "/login";
      return;
    }

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/bookings/hold", {
        event_id: Number(id),
        seats,
      });

      const newBooking = response.data.booking;
      if (!newBooking?.id) {
        throw new Error("The server did not return a booking ID.");
      }

      setBooking(newBooking);
      setMessage(response.data.message || "Seats held successfully for 5 minutes.");
      await loadEvent();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to hold seats.");
    } finally {
      setProcessing(false);
    }
  };

  const confirmBooking = async () => {
    if (!booking?.id) return;

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(
        `/bookings/${booking.id}/confirm`,
        {},
        {
          headers: {
            "Idempotency-Key": `seatsure-${booking.id}-${Date.now()}`,
          },
        }
      );

      setMessage(response.data.message || "Booking confirmed successfully!");
      setBooking(null);
      await loadEvent();
    } catch (err) {
      setError(err.response?.data?.message || "Booking confirmation failed.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="page-message">Loading event...</div>;
  if (!event) return <div className="page-message">{error || "Event not found."}</div>;

  return (
    <main className="event-details-page">
      <Link to="/" className="back-link">← Back to Events</Link>

      <section className="event-details-card">
        <div className="event-details-banner">
          <Ticket size={55} />
          <span>SEATSURE EVENT</span>
        </div>

        <div className="event-details-content">
          <h1>{event.title}</h1>
          <p className="event-description">
            {event.description || "Join us for an exciting event!"}
          </p>

          <div className="event-info">
            <p><CalendarDays size={19} />
              {new Date(event.event_date).toLocaleString()}
            </p>
            <p><MapPin size={19} />{event.venue}</p>
            <p><Users size={19} />Capacity: {event.capacity}</p>
          </div>

          <div className="availability-panel">
            <div>
              <span>Available Seats</span>
              <strong>{event.available_seats}</strong>
            </div>
            <div>
              <span>Currently Held</span>
              <strong>{event.held_seats}</strong>
            </div>
            <div>
              <span>Confirmed</span>
              <strong>{event.confirmed_seats}</strong>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          {!booking ? (
            <div className="booking-panel">
              <h2>Reserve Your Seats</h2>
              <div className="seat-selector">
                <button
                  type="button"
                  onClick={() => setSeats((n) => Math.max(1, n - 1))}
                  disabled={seats <= 1}
                >
                  <Minus size={18} />
                </button>
                <strong>{seats}</strong>
                <button
                  type="button"
                  onClick={() => setSeats((n) =>
                    Math.min(Number(event.available_seats) || 1, n + 1)
                  )}
                  disabled={seats >= Number(event.available_seats)}
                >
                  <Plus size={18} />
                </button>
              </div>

              <button
                className="primary-btn"
                onClick={holdSeats}
                disabled={processing || Number(event.available_seats) < 1}
              >
                {processing ? "Please wait..." : "Hold Seats"}
              </button>
              <small>Seats are temporarily held for 5 minutes.</small>
            </div>
          ) : (
            <div className="booking-panel">
              <h2>Your seats are held!</h2>
              <p>Booking ID: {booking.id}</p>
              <p>Seats reserved: {booking.seats}</p>
              <p>Complete confirmation before the hold expires.</p>
              <button
                className="primary-btn"
                onClick={confirmBooking}
                disabled={processing}
              >
                {processing ? "Confirming..." : "Confirm Booking"}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
