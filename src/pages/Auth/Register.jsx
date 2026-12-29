import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../api";
import "./Login.css";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prevData) => ({ ...prevData, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      const payload = response.data?.data || response.data;
      if (payload?.token) {
        // Automatically sign in the newly registered user
        login(response.data);
        const role = (payload.role || "user").toLowerCase().trim();
        if (role === "admin") {
          navigate("/admin/dashboard");
        } else if (role === "theater") {
          navigate("/theater/dashboard");
        } else {
          navigate("/");
        }
      } else {
        navigate("/login");
      }
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        setError("Server timed out. If the backend is waking up on Render, please retry in a few seconds.");
      } else if (!err.response) {
        setError("Cannot reach the server. Check that the backend is running.");
      } else {
        setError(err.response?.data?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper container-fluid px-3">
      <div className="login-card shadow-2xl animate-fade-in">
        <div className="p-4 p-sm-5">
          <div className="text-center mb-4">
            <h1 className="fw-black text-white mb-2 tracking-tighter display-6">
              JOIN <span className="text-danger">CINEBOOK</span>
            </h1>
            <p className="text-secondary small text-uppercase tracking-widest opacity-75">
              Create your account to start booking
            </p>
          </div>

          {error && (
            <div className="alert alert-danger border-0 bg-danger bg-opacity-10 text-danger small py-3 rounded-3 mb-4 d-flex align-items-center">
              <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="custom-form-spacing" autoComplete="off">
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-person"></i>
                </span>
                <input
                  type="text"
                  name="name"
                  autoComplete="off"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  className="form-control"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-envelope"></i>
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="off"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  className="form-control"
                  placeholder="example@gmail.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-lock"></i>
                </span>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  className="form-control"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label">Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-shield-check"></i>
                </span>
                <input
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  className="form-control"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-danger w-100 py-3 fw-black tracking-widest transition-all mb-3"
              disabled={loading}
            >
              {loading ? <span className="spinner-border spinner-border-sm"></span> : "CREATE ACCOUNT"}
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-secondary small mb-0">
              Already have an account?{" "}
              <Link to="/login" className="text-danger text-decoration-none fw-black hover-underline">
                Login Here
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        .hover-underline:hover { text-decoration: underline !important; }
        
        .animate-fade-in {
          animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (min-height: 900px) {
          .custom-form-spacing .mb-3 { margin-bottom: 1.5rem !important; }
        }
      `}</style>
    </div>
  );
};

export default Register;
