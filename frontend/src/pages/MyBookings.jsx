
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Ticket,
  XCircle,
  RefreshCw
} from "lucide-react";
import api from "../services/api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/bookings/my-bookings");
      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (id) => {
    if (!id) {
      setError("Booking ID is missing.");
      return;
    }

    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    setCancellingId(id);
    setError("");
    setMessage("");

    try {
      const response = await api.delete(
        `/bookings/${id}/cancel`
      );

      setMessage(
        response.data.message || "Booking cancelled successfully!"
      );

      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="my-bookings-page">
      <div className="bookings-heading">
        <div>
          <h1>My Bookings</h1>
          <p>Manage your event reservations in one place.</p>
        </div>

        <button className="refresh-btn" onClick={loadBookings}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}

      {loading ? (
        <p className="page-message">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-bookings">
          <Ticket size={45} />
          <h2>No bookings yet</h2>
          <p>Explore events and reserve your seats.</p>
          <Link to="/" className="primary-btn browse-btn">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <article
              className="booking-card"
              key={booking.booking_id}
            >
              <div className="booking-card-icon">
                <Ticket size={27} />
              </div>

              <div className="booking-card-content">
                <h2>{booking.event_title}</h2>

                <p>
                  <CalendarDays size={16} />
                  {new Date(booking.event_date).toLocaleString()}
                </p>

                <p>
                  <MapPin size={16} />
                  {booking.venue}
                </p>

                <p>Booking ID: #{booking.booking_id}</p>
                <p>Seats: {booking.seats}</p>

                <span className={`booking-status ${booking.status}`}>
                  {booking.status}
                </span>
              </div>

              {(booking.status === "confirmed" ||
                booking.status === "held") && (
                <button
                  className="cancel-btn"
                  onClick={() => cancelBooking(booking.booking_id)}
                  disabled={cancellingId === booking.booking_id}
                >
                  <XCircle size={17} />
                  {cancellingId === booking.booking_id
                    ? "Cancelling..."
                    : "Cancel"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
