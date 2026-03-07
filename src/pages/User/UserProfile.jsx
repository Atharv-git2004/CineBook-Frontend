import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "../../context/AuthContext";
import API from '../../api';

/**
 * UserProfile Component
 * Manages user personal information and quick account actions.
 * Optimized for displays ranging from mobile phones to 4K ultra-wide monitors.
 */
const UserProfile = () => {
  const { user, setUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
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
      // Sending updated profile data to the backend
      const { data } = await API.put(`/users/profile`, formData);
      
      // Synchronize Context and LocalStorage
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));
      
      setIsEditing(false);
      setMessage({ type: 'success', text: "Profile updated successfully! ✨" });
    } catch (error) {
      setMessage({ type: 'danger', text: error.response?.data?.message || "Failed to update profile." });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate('/');
    }
  };

  if (!user) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center bg-white px-4">
      <div className="mb-4 opacity-25">
        <i className="bi bi-person-lock display-1 text-danger"></i>
      </div>
      <h3 className="fw-black text-dark mb-1">Access Denied</h3>
      <p className="text-secondary text-center small max-w-300">Please login to access your profile and booking history.</p>
      <button onClick={() => navigate('/login')} className="btn btn-danger px-5 py-2 rounded-pill mt-3 fw-bold shadow-sm transition-all">
        LOGIN TO CONTINUE
      </button>
    </div>
  );

  return (
    <div className="min-vh-100 py-5 bg-light-soft px-3">
      <div className="container-fluid">
        <div className="row justify-content-center">
          {/* Fluid column scaling from mobile to ultra-wide */}
          <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5 col-xxl-4">
            
            <div className="card shadow-soft border-0 rounded-5 overflow-hidden">
              {/* Profile Branding Section */}
              <div className="profile-banner bg-white border-bottom">
                <div className="p-4 p-md-5 text-center">
                  <div className="avatar-circle mx-auto mb-3 shadow-sm transition-all">
                    {formData.name ? formData.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <h4 className="fw-black text-dark mb-0 text-uppercase letter-spacing-sm">{formData.name || 'User'}</h4>
                  <p className="small text-muted mb-0 fw-bold opacity-75">{formData.email}</p>
                </div>
              </div>

              {/* Form Section */}
              <div className="card-body p-4 p-lg-5 bg-white">
                {message.text && (
                  <div className={`alert alert-${message.type} border-0 rounded-4 small text-center mb-4 animate-slide-in shadow-xs`}>
                    {message.text}
                  </div>
                )}
                
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="field-label-v3">Full Name</label>
                    <div className={`custom-input-group ${isEditing ? 'active' : ''}`}>
                      <i className="bi bi-person text-secondary"></i>
                      <input 
                        type="text" 
                        name="name"
                        className="form-control" 
                        value={formData.name} 
                        onChange={handleChange}
                        readOnly={!isEditing}
                        required
                        placeholder="Your Name"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="field-label-v3">Email Address</label>
                    <div className="custom-input-group disabled-field">
                      <i className="bi bi-envelope-at text-muted"></i>
                      <input 
                        type="email" 
                        className="form-control text-muted" 
                        value={formData.email} 
                        readOnly 
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="field-label-v3">Phone Number</label>
                    <div className={`custom-input-group ${isEditing ? 'active' : ''}`}>
                      <i className="bi bi-phone text-secondary"></i>
                      <input 
                        type="text" 
                        name="phone"
                        className="form-control" 
                        value={formData.phone} 
                        onChange={handleChange}
                        readOnly={!isEditing}
                        placeholder="Add phone number"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    {!isEditing ? (
                      <button 
                        type="button" 
                        onClick={() => setIsEditing(true)} 
                        className="btn btn-outline-danger w-100 py-3 fw-black rounded-4 transition-all letter-spacing-sm"
                      >
                        EDIT PROFILE
                      </button>
                    ) : (
                      <div className="d-flex flex-column flex-sm-row gap-2 animate-fade-in">
                        <button type="submit" disabled={loading} className="btn btn-danger w-100 py-3 fw-black rounded-4 shadow-danger">
                          {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : 'SAVE CHANGES'}
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setIsEditing(false)} 
                          className="btn btn-light border w-100 py-3 fw-black rounded-4 text-secondary"
                        >
                          CANCEL
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>
            
            {/* Contextual Actions */}
            <div className="mt-4 bg-white rounded-4 shadow-sm p-3 d-flex justify-content-around border border-light">
              <button className="btn btn-link text-decoration-none text-dark x-small-bold p-2" onClick={() => navigate('/my-bookings')}>
                <i className="bi bi-ticket-perforated text-danger me-2"></i> BOOKINGS
              </button>
              <div className="vr opacity-10"></div>
              <button className="btn btn-link text-decoration-none text-danger x-small-bold p-2" onClick={handleLogout}>
                <i className="bi bi-power me-2"></i> LOGOUT
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .bg-light-soft { background-color: #fcfdfe; }
        .fw-black { font-weight: 900; }
        .letter-spacing-sm { letter-spacing: 1px; }
        .x-small-bold { font-size: 11px; font-weight: 900; letter-spacing: 0.5px; }
        .shadow-soft { box-shadow: 0 10px 40px rgba(0,0,0,0.04); }
        .shadow-danger { box-shadow: 0 8px 16px rgba(220, 53, 69, 0.2); }
        .max-w-300 { max-width: 300px; }

        .avatar-circle { 
          width: 90px; height: 90px; 
          background: #fff5f5; 
          border-radius: 50%; 
          display: flex; align-items: center; justify-content: center; 
          font-size: 38px; font-weight: 900; color: #dc3545; 
          border: 3px solid #fff;
          box-shadow: 0 5px 15px rgba(220, 53, 69, 0.1);
        }

        .field-label-v3 { 
          font-size: 10px; font-weight: 900; color: #adb5bd; 
          text-transform: uppercase; margin-bottom: 6px; display: block; 
          letter-spacing: 0.8px;
        }

        .custom-input-group {
          display: flex; align-items: center; 
          background: #fff;
          border-radius: 14px; 
          padding: 0 18px; 
          border: 1.5px solid #edf2f7;
          transition: all 0.3s ease;
        }
        
        .custom-input-group.active { 
          border-color: #dc3545; 
          box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.05);
        }
        
        .disabled-field { 
          background: #f8fafc; 
          border-style: solid;
          opacity: 0.8;
        }
        
        .custom-input-group .form-control {
          border: none; background: transparent; padding: 14px 12px;
          font-weight: 700; color: #2d3748; box-shadow: none;
          font-size: 0.95rem;
        }

        .custom-input-group .form-control:read-only { cursor: default; }

        .transition-all { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        
        @keyframes slideIn { 
          from { transform: translateY(-15px); opacity: 0; } 
          to { transform: translateY(0); opacity: 1; } 
        }
        
        .animate-slide-in { animation: slideIn 0.4s ease-out; }
        .animate-fade-in { animation: fadeIn 0.4s ease-in; }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 576px) {
          .avatar-circle { width: 75px; height: 75px; font-size: 30px; }
          .profile-banner .p-4 { padding: 2rem 1.5rem !important; }
        }
      `}</style>
    </div>
  );
};

export default UserProfile;