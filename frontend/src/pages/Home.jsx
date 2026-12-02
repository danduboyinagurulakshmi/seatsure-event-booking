
import { useEffect, useState } from "react";
import { Search, Ticket, ShieldCheck, Zap } from "lucide-react";
import api from "../services/api";
import EventCard from "../components/EventCard";

function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");
        setEvents(response.data.events || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load events. Please check your backend server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) =>
    `${event.title} ${event.venue}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main>
      <section className="hero-section">
        <div className="hero-text">
          <span className="hero-tag">YOUR NEXT EXPERIENCE STARTS HERE</span>

          <h1>
            Discover Events.
            <br />
            <span>Book Your Seats.</span>
          </h1>

          <p>
            Find exciting events, reserve your seats, and enjoy
            unforgettable experiences with SeatSure.
          </p>

          <a href="#events" className="hero-btn">
            Explore Events <Ticket size={19} />
          </a>
        </div>

        <div className="hero-visual">
          <div className="ticket-illustration">
            <Ticket size={100} strokeWidth={1.3} />
            <h2>YOUR SEAT</h2>
            <p>YOUR EXPERIENCE</p>
            <span>SEATSURE</span>
          </div>
          <div className="floating-icon">🎉</div>
        </div>
      </section>

      <section className="features-section">
        <div className="feature">
          <Ticket size={25} />
          <div>
            <h3>Easy Booking</h3>
            <p>Reserve seats in seconds</p>
          </div>
        </div>

        <div className="feature">
          <ShieldCheck size={25} />
          <div>
            <h3>Secure Reservations</h3>
            <p>Protected booking process</p>
          </div>
        </div>

        <div className="feature">
          <Zap size={25} />
          <div>
            <h3>Live Availability</h3>
            <p>Check available seats</p>
          </div>
        </div>
      </section>

      <section className="events-section" id="events">
        <div className="events-heading">
          <div>
            <span className="section-tag">FIND YOUR EXPERIENCE</span>
            <h2>Upcoming Events</h2>
            <p>Explore events and reserve your favourite seats.</p>
          </div>

          <div className="search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search events or venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="status-message">Loading events...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : filteredEvents.length === 0 ? (
          <p className="status-message">
            No events found. Try another search.
          </p>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      <footer className="footer">
        <h2>SeatSure</h2>
        <p>Book smarter. Experience better.</p>
        <p>© 2026 SeatSure. All rights reserved.</p>
      </footer>
    </main>
  );
}

export default Home;
