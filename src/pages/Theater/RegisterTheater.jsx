import React, { useState } from "react";
import API from "../../api";
import TheaterSidebar from "../../components/TheaterSidebar";

const RegisterTheater = () => {
  const [theaterDetails, setTheaterDetails] = useState({
    name: "",
    location: "",
    city: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  /**
   * Handle Input Changes
   * Updates state based on the 'name' attribute of the input field.
   */
  const handleChange = (e) => {
    setTheaterDetails({ ...theaterDetails, [e.target.name]: e.target.value });
  };

  /**
   * Submit Registration Request
   * Triggers the POST request to /api/theaters/register
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic frontend validation to prevent empty strings
    if (!theaterDetails.name || !theaterDetails.location || !theaterDetails.city || !theaterDetails.phone) {
      alert("Please fill in all fields before submitting.");
      return;
    }

    setLoading(true);
    try {
      // POST request to the backend
      const response = await API.post("/theaters/register", theaterDetails);
      
      if (response.status === 201) {
        alert("Success: Application submitted! Our admin will review your request shortly. ⏳");
        // Reset form on success
        setTheaterDetails({ name: "", location: "", city: "", phone: "" });
      }
    } catch (err) {
      // Extract specific error message from backend if available
      const errorMsg = err.response?.data?.message || "Registration failed. Please check your connection.";
      const debugErr = err.response?.data?.error || "";
      
      console.error("Registration Failure:", errorMsg, debugErr);
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="universal-admin-wrapper">
      <TheaterSidebar />

      {/* Main Content Area */}
      <main className="registration-content-area">
        <div className="container-fluid py-4 py-lg-5 px-3 px-md-5">
          <div className="row justify-content-center align-items-center g-0">
            <div className="col-12 col-sm-11 col-md-10 col-xl-9 col-xxl-7">
              
              {/* Header Section */}
              <header className="text-center mb-4 mb-lg-5 animate-fade-in">
                <div className="icon-badge-glow mb-3 mb-md-4">
                  <i className="bi bi-building-add text-danger display-4"></i>
                </div>
                <h1 className="fw-black text-white mb-2 letter-spacing-tight text-uppercase responsive-h1">
                  Partner <span className="text-danger">With Us</span>
                </h1>
                <p className="text-secondary fw-bold tracking-widest opacity-75 small">
                  ONBOARD YOUR CINEMA TO OUR GLOBAL NETWORK
                </p>
              </header>

              {/* Form Card */}
              <div className="card registration-card shadow-2xl border-0 rounded-4 overflow-hidden">
                <div className="card-body p-4 p-lg-5">
                  <form onSubmit={handleSubmit}>
                    <div className="row g-3 g-md-4">
                      {/* Theater Name */}
                      <div className="col-12 col-md-6 mb-2 mb-md-0">
                        <label className="form-label-custom">Theater Identity</label>
                        <div className="input-group-modern">
                          <span className="input-icon">
                            <i className="bi bi-shop"></i>
                          </span>
                          <input
                            type="text"
                            name="name"
                            className="form-control-modern"
                            placeholder="Cinema Name (e.g. IMAX)"
                            value={theaterDetails.name}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      {/* Location */}
                      <div className="col-12 col-md-6 mb-2 mb-md-0">
                        <label className="form-label-custom">Exact Location</label>
                        <div className="input-group-modern">
                          <span className="input-icon">
                            <i className="bi bi-geo-alt-fill"></i>
                          </span>
                          <input
                            type="text"
                            name="location"
                            className="form-control-modern"
                            placeholder="Street, Area"
                            value={theaterDetails.location}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      {/* City */}
                      <div className="col-12 col-md-6 mb-2 mb-md-0">
                        <label className="form-label-custom">City</label>
                        <div className="input-group-modern">
                          <span className="input-icon">
                            <i className="bi bi-building"></i>
                          </span>
                          <input
                            type="text"
                            name="city"
                            className="form-control-modern"
                            placeholder="City"
                            value={theaterDetails.city}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div className="col-12 col-md-6 mb-2 mb-md-0">
                        <label className="form-label-custom">Contact Support</label>
                        <div className="input-group-modern">
                          <span className="input-icon text-secondary small">+91</span>
                          <input
                            type="text"
                            name="phone"
                            className="form-control-modern"
                            placeholder="Mobile Number"
                            value={theaterDetails.phone}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-4 mt-lg-5">
                      <button 
                        type="submit" 
                        className="btn btn-registration-submit w-100 py-3 py-lg-4 fs-5"
                        disabled={loading}
                      >
                        {loading ? (
                          <div className="d-flex align-items-center justify-content-center">
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            <span className="tracking-widest fw-black">VERIFYING...</span>
                          </div>
                        ) : (
                          <span className="tracking-widest fw-black">SUBMIT APPLICATION <i className="bi bi-chevron-right ms-2"></i></span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Notice Section */}
              <footer className="mt-4 mt-lg-5 p-4 rounded-4 bg-dark-glass border-glass d-flex flex-column flex-sm-row align-items-center gap-3">
                <i className="bi bi-shield-check text-info fs-3"></i>
                <div className="text-center text-sm-start">
                  <h6 className="text-white small fw-bold mb-1 uppercase tracking-wider">Verification Process</h6>
                  <p className="text-secondary small mb-0 lh-sm">
                    Credentials will be verified by our team. Approval grants access to real-time seat management and ticket analytics.
                  </p>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .universal-admin-wrapper {
          display: flex;
          background-color: #050505;
          min-height: 100vh;
          width: 100%;
        }

        .registration-content-area {
          flex-grow: 1;
          min-height: 100vh;
          background-color: #050505;
          width: 100%;
          transition: margin-left 0.3s ease;
        }

        @media (min-width: 992px) {
          .registration-content-area { margin-left: 260px; }
        }

        .fw-black { font-weight: 900; }
        .letter-spacing-tight { letter-spacing: -2px; }
        .tracking-widest { letter-spacing: 3px; }
        
        .responsive-h1 { font-size: calc(1.8rem + 1.5vw); }

        .icon-badge-glow {
          display: inline-block;
          padding: 1rem;
          border-radius: 50%;
          background: rgba(220, 53, 69, 0.1);
          animation: pulse-red 2s infinite;
        }

        .registration-card {
          background: #0f172a;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          max-width: 1200px;
          margin: 0 auto;
        }

        .form-label-custom {
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          color: #64748b;
          letter-spacing: 1.2px;
          margin-bottom: 8px;
        }

        .input-group-modern {
          display: flex;
          background: #020617;
          border: 1px solid #1e293b;
          border-radius: 12px;
          transition: border-color 0.3s;
        }

        .input-group-modern:focus-within { border-color: #ef4444; }

        .input-icon {
          padding: 12px 18px;
          color: #ef4444;
          border-right: 1px solid #1e293b;
          display: flex;
          align-items: center;
        }

        .form-control-modern {
          background: transparent;
          border: none;
          color: white;
          padding: 12px 18px;
          width: 100%;
          font-size: 0.95rem;
        }

        .form-control-modern:focus { outline: none; }

        .btn-registration-submit {
          background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
          color: white;
          border: none;
          border-radius: 12px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .btn-registration-submit:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4);
        }

        .bg-dark-glass { background: rgba(255, 255, 255, 0.03); }
        .border-glass { border: 1px solid rgba(255, 255, 255, 0.05); }

        @keyframes pulse-red {
          0% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.4); }
          70% { box-shadow: 0 0 0 15px rgba(220, 53, 69, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
        }

        .animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default RegisterTheater;