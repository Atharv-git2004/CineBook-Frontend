import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { GoogleLogin } from "@react-oauth/google";
import API from "../../api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLoginSuccess = (responseData) => {
    login(responseData);
    const data = responseData.data || responseData;
    const role = (data.user?.role || data.role || "user").toLowerCase().trim();

    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "theater") {
      navigate("/theater/dashboard");
    } else {
      navigate("/");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await API.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });
      handleLoginSuccess(response.data);
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        setError("Server timed out. If the backend is waking up on Render, please retry in a few seconds.");
      } else if (!err.response) {
        setError("Cannot reach the server. Check that the backend is running.");
      } else {
        setError(err.response?.data?.message || "Login failed. Please check credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError("");

    try {
      const response = await API.post("/auth/google", {
        tokenId: credentialResponse.credential,
      });

      if (response.data.success) {
        handleLoginSuccess(response.data);
      } else {
        setError(response.data.message || "Google Login failed.");
      }
    } catch (err) {
      setError("Google authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container container-fluid d-flex align-items-center justify-content-center p-3">
      <div className="login-glass-card shadow-2xl overflow-hidden w-100">
        <div className="row g-0 h-100">
          {/* Main Login Side */}
          <div className="col-12 p-4 p-sm-5 d-flex flex-column justify-content-center">
            <div className="brand-header text-center mb-4">
              <h1 className="display-6 fw-black text-white mb-0 tracking-tighter">
                CINE<span className="text-danger">BOOK</span>
              </h1>
              <p className="text-secondary small text-uppercase tracking-widest mt-1">Authorized Access Only</p>
            </div>

            {error && (
              <div className="alert alert-danger border-0 bg-danger bg-opacity-10 text-danger small py-3 text-center rounded-3 animate-fade-in">
                <i className="bi bi-exclamation-triangle-fill me-2"></i> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-2" autoComplete="off">
              <div className="mb-3">
                <label className="form-label text-secondary extra-small fw-black tracking-widest">EMAIL IDENTITY</label>
                <div className="input-group custom-input-group">
                  <span className="input-group-text bg-black-20 border-0 text-secondary px-3">
                    <i className="bi bi-person-bounding-box"></i>
                  </span>
                  <input
                    type="email"
                    name="cinebook_login_email"
                    autoComplete="off"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                    className="form-control bg-black-20 border-0 text-white shadow-none py-3 px-2"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label text-secondary extra-small fw-black tracking-widest">SECURE KEY</label>
                <div className="input-group custom-input-group">
                  <span className="input-group-text bg-black-20 border-0 text-secondary px-3">
                    <i className="bi bi-shield-lock"></i>
                  </span>
                  <input
                    type="password"
                    name="cinebook_login_password"
                    autoComplete="new-password"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                    className="form-control bg-black-20 border-0 text-white shadow-none py-3 px-2"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-danger w-100 py-3 fw-black tracking-widest transition-all hover-glow mb-4"
                disabled={loading}
              >
                {loading ? <span className="spinner-border spinner-border-sm"></span> : "VALIDATE & ENTER"}
              </button>
            </form>

            <div className="divider d-flex align-items-center mb-4">
              <span className="line flex-grow-1 bg-secondary opacity-25"></span>
              <span className="px-3 text-secondary extra-small fw-bold">OR SOCIAL LOGIN</span>
              <span className="line flex-grow-1 bg-secondary opacity-25"></span>
            </div>

            <div className="d-flex justify-content-center mb-4 social-login-container">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google Login Failed")}
                theme="filled_black"
                shape="rectangular"
                text="signin_with"
                width="100%"
              />
            </div>

            <div className="text-center">
              <p className="text-secondary small mb-0">
                New to the platform?{" "}
                <Link to="/register" className="text-danger text-decoration-none fw-black hover-underline">
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .login-page-container { 
          min-height: 100vh; 
          background: radial-gradient(circle at center, #1a1a1a 0%, #000000 100%); 
        }
        
        .login-glass-card { 
          max-width: 480px; 
          background: rgba(18, 18, 18, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 28px;
        }

        .bg-black-20 { background-color: rgba(0, 0, 0, 0.3) !important; }
        .custom-input-group { border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 12px; overflow: hidden; transition: 0.3s; }
        .custom-input-group:focus-within { border-color: #dc3545; box-shadow: 0 0 15px rgba(220, 53, 69, 0.2); }
        
        .fw-black { font-weight: 900; }
        .extra-small { font-size: 10.5px; }
        .tracking-widest { letter-spacing: 2.5px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        
        .transition-all { transition: all 0.3s ease; }
        .hover-glow:hover { box-shadow: 0 0 20px rgba(220, 53, 69, 0.4); transform: translateY(-2px); }
        .hover-underline:hover { text-decoration: underline !important; }

        .line { height: 1px; }

        @media (max-width: 576px) {
          .login-glass-card { border-radius: 0; background: #000; border: none; }
          .login-page-container { padding: 0 !important; background: #000; }
        }

        .animate-fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default Login;
