
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { UserPlus, User, Mail, Lock } from "lucide-react";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/register", form);
      setMessage(response.data.message || "Registration successful! Please login.");
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-icon"><UserPlus size={30} /></div>
        <h1>Create Account</h1>
        <p>Join SeatSure and book your favourite events.</p>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <label>Full Name</label>
        <div className="input-wrapper">
          <User size={18} />
          <input name="name" placeholder="Enter your name"
            value={form.name} onChange={handleChange} required />
        </div>

        <label>Email Address</label>
        <div className="input-wrapper">
          <Mail size={18} />
          <input type="email" name="email" placeholder="Enter your email"
            value={form.email} onChange={handleChange} required />
        </div>

        <label>Password</label>
        <div className="input-wrapper">
          <Lock size={18} />
          <input type="password" name="password" placeholder="Create a password"
            value={form.password} onChange={handleChange}
            minLength={8} required />
        </div>

        <button className="primary-btn" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
