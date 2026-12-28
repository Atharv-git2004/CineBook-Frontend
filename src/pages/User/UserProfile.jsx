import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../api";

const UserProfile = () => {
  const { user, setUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put(`/users/profile`, formData);
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));
      setIsEditing(false);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error) {
      setMessage({ type: "danger", text: error.response?.data?.message || "Failed to update profile." });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 4000);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate("/");
    }
  };

  if (!user) {
    return (
      <div className="cb-page d-flex flex-column align-items-center justify-content-center px-4 text-center">
        <i className="bi bi-person-lock display-1 text-danger opacity-50 mb-3"></i>
        <h3 className="fw-black text-white">Access Denied</h3>
        <p className="text-muted small">Please sign in to view your profile and tickets.</p>
        <button onClick={() => navigate("/login")} className="cb-btn-primary mt-2">
          Sign In to Continue
        </button>
      </div>
    );
  }

  return (
    <div className="cb-page py-5 px-3">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
            <div className="cb-card overflow-hidden">
              {/* Profile Header */}
              <div className="cb-profile-header text-center p-4 p-md-5">
                <div className="cb-profile-avatar mx-auto mb-3">
                  {formData.name ? formData.name.charAt(0).toUpperCase() : "U"}
                </div>
                <h3 className="fw-black text-white mb-1">{formData.name || "User"}</h3>
                <p className="small mb-2" style={{ color: "#94a3b8" }}>
                  {formData.email}
                </p>
                <span className="cb-pill cb-pill-accent text-uppercase" style={{ fontSize: "10px" }}>
                  {user.role || "user"}
                </span>
              </div>

              {/* Form */}
              <div className="p-4 p-md-5">
                {message.text && (
                  <div
                    className={`alert border-0 rounded-4 small text-center mb-4 ${
                      message.type === "success"
                        ? "bg-success bg-opacity-10 text-success"
                        : "bg-danger bg-opacity-10 text-danger"
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="cb-field-label">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="cb-input w-100"
                      value={formData.name}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      required
                      placeholder="Your Name"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="cb-field-label">Email Address</label>
                    <input
                      type="email"
                      className="cb-input w-100 opacity-75"
                      value={formData.email}
                      readOnly
                    />
                  </div>

                  <div className="mb-4">
                    <label className="cb-field-label">Phone Number</label>
                    <input
                      type="text"
                      name="phone"
                      className="cb-input w-100"
                      value={formData.phone}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      placeholder="Add phone number"
                    />
                  </div>

                  {!isEditing ? (
                    <button type="button" onClick={() => setIsEditing(true)} className="cb-btn-primary w-100 py-3">
                      <i className="bi bi-pencil-square"></i> Edit Profile
                    </button>
                  ) : (
                    <div className="d-flex gap-2">
                      <button type="submit" disabled={loading} className="cb-btn-primary flex-grow-1 py-3">
                        {loading ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="cb-btn-ghost py-3 px-4"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Quick Links */}
            <div className="cb-card mt-3 p-3 d-flex justify-content-around align-items-center">
              <button
                type="button"
                className="btn btn-link text-decoration-none text-white fw-bold small"
                onClick={() => navigate("/my-bookings")}
              >
                <i className="bi bi-ticket-perforated text-danger me-2"></i>My Tickets
              </button>
              <div className="vr opacity-25"></div>
              <button
                type="button"
                className="btn btn-link text-decoration-none text-danger fw-bold small"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2"></i>Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .cb-profile-header {
          background:
            radial-gradient(circle at 50% 0%, rgba(229,9,20,0.25), transparent 70%),
            rgba(255,255,255,0.02);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .cb-profile-avatar {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff1e29 0%, #9b050c 100%);
          color: #fff;
          font-family: var(--cb-font-display);
          font-size: 36px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 12px 30px rgba(229,9,20,0.4);
          border: 3px solid rgba(255,255,255,0.2);
        }
        .cb-field-label {
          display: block;
          font-size: 10.5px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          color: #8b96ad;
          margin-bottom: 6px;
        }
      `}</style>
    </div>
  );
};

export default UserProfile;
