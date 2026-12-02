
import { Link, NavLink } from "react-router-dom";
import { Ticket, Home, CalendarDays, LogIn, UserPlus } from "lucide-react";

function Navbar() {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <Ticket size={27} />
        <span>SeatSure</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">
          <Home size={17} /> Home
        </NavLink>

        {isLoggedIn ? (
          <>
            <NavLink to="/my-bookings">
              <CalendarDays size={17} /> My Bookings
            </NavLink>
            <button
              className="nav-button"
              onClick={() => {
                localStorage.removeItem("token");
                window.location.href = "/";
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">
              <LogIn size={17} /> Login
            </NavLink>
            <Link to="/register" className="register-btn">
              <UserPlus size={17} /> Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
