
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Users } from "lucide-react";

function EventCard({ event }) {
  const eventDate = new Date(event.event_date);

  return (
    <div className="event-card">
      <div className="event-image">
        <span className="event-category">Featured Event</span>
        <span className="event-icon">🎟️</span>
      </div>

      <div className="event-content">
        <h3>{event.title}</h3>

        <p className="event-description">
          {event.description || "Join us for this exciting event!"}
        </p>

        <div className="event-info">
          <p>
            <CalendarDays size={16} />
            {eventDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>

          <p>
            <MapPin size={16} />
            {event.venue}
          </p>

          <p>
            <Users size={16} />
            {event.available_seats} seats available
          </p>
        </div>

        <Link to={`/events/${event.id}`} className="view-event-btn">
          View Event →
        </Link>
      </div>
    </div>
  );
}

export default EventCard;
