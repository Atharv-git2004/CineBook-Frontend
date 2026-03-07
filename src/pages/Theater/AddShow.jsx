import React, { useState, useEffect } from "react";
import API from "../../api";
import TheaterSidebar from "../../components/TheaterSidebar";
import { useNavigate } from "react-router-dom";

const AddShow = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    movie: "",
    theater: "",
    screenName: "",
    date: "",
    time: "",
    ticketPrice: "",
    totalSeats: "",
  });

  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Current date to prevent past scheduling
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesRes, theatersRes] = await Promise.all([
          API.get("/movies"),
          API.get("/theaters/my-theaters"),
        ]);

        setMovies(Array.isArray(moviesRes.data) ? moviesRes.data : []);
        const approved = (Array.isArray(theatersRes.data) ? theatersRes.data : []).filter(t => t.isApproved);
        setTheaters(approved);
      } catch (err) {
        setErrorMessage("Failed to fetch data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ 
      ...formData, 
      [name]: (name === "ticketPrice" || name === "totalSeats") ? (value === "" ? "" : Number(value)) : value 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.ticketPrice <= 0 || formData.totalSeats <= 0) {
      return alert("Please enter valid price and seat numbers.");
    }

    setSubmitting(true);
    try {
      await API.post("/shows", formData);
      alert("Show Added Successfully 🎉");
      navigate("/theater/manage-shows"); 
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Operation failed."));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="spinner-border text-danger" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  return (
    <div className="universal-layout-wrapper">
      <TheaterSidebar />

      <main className="main-viewport-fluid">
        <div className="container-fluid py-4 px-3 px-lg-5" style={{ maxWidth: "1200px" }}>
          
          {/* Header Section */}
          <div className="d-flex flex-column flex-sm-row align-items-sm-center mb-5 mt-2 gap-3">
             <button onClick={() => navigate(-1)} className="btn btn-dark border-secondary border-opacity-25 rounded-circle shadow-sm hover-effect flex-shrink-0" style={{ width: '45px', height: '45px' }}>
                <i className="bi bi-arrow-left"></i>
             </button>
             <div>
                <h2 className="fw-black text-white mb-0 tracking-tighter text-uppercase display-6">Schedule <span className="text-danger">Show</span></h2>
                <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75 mb-0">Create screening sessions</p>
             </div>
          </div>

          {theaters.length === 0 ? (
            <div className="card bg-dark border-secondary border-opacity-10 rounded-4 p-5 text-center">
              <i className="bi bi-shield-lock text-warning display-4 mb-3 opacity-50"></i>
              <h5 className="fw-bold">No Approved Theaters</h5>
              <p className="text-secondary small">You can schedule shows once your theater is approved by the administrator.</p>
            </div>
          ) : (
            <div className="card border-0 rounded-4 overflow-hidden shadow-lg" style={{ background: "#0f172a", border: "1px solid #1e293b !important" }}>
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    
                    {/* section 1: Movie & Theater Selection */}
                    <div className="col-lg-6">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Movie Selection</label>
                      <select name="movie" className="form-select custom-input py-2 shadow-none" value={formData.movie} onChange={handleChange} required>
                        <option value="">Select Movie</option>
                        {movies.map((m) => <option key={m._id} value={m._id} className="bg-dark">{m.title} ({m.language})</option>)}
                      </select>
                    </div>

                    <div className="col-lg-6">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Target Theater</label>
                      <select name="theater" className="form-select custom-input py-2 shadow-none" value={formData.theater} onChange={handleChange} required>
                        <option value="">Select Theater</option>
                        {theaters.map((t) => <option key={t._id} value={t._id} className="bg-dark">{t.name} - {t.city}</option>)}
                      </select>
                    </div>

                    {/* section 2: Venue Details */}
                    <div className="col-md-4">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Auditorium / Screen</label>
                      <input type="text" name="screenName" className="form-control custom-input py-2 shadow-none" placeholder="e.g. Screen 1" value={formData.screenName} onChange={handleChange} required />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Ticket Price (₹)</label>
                      <input type="number" name="ticketPrice" className="form-control custom-input py-2 shadow-none" placeholder="150" value={formData.ticketPrice} onChange={handleChange} required />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Total Capacity</label>
                      <input type="number" name="totalSeats" className="form-control custom-input py-2 shadow-none" placeholder="100" value={formData.totalSeats} onChange={handleChange} required />
                    </div>

                    {/* section 3: Timing */}
                    <div className="col-md-6">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Show Date</label>
                      <input type="date" name="date" min={today} className="form-control custom-input py-2 shadow-none color-scheme-dark" value={formData.date} onChange={handleChange} required />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label x-small fw-black text-secondary text-uppercase tracking-wider">Show Time</label>
                      <input type="time" name="time" className="form-control custom-input py-2 shadow-none color-scheme-dark" value={formData.time} onChange={handleChange} required />
                    </div>

                    {/* Submit Button */}
                    <div className="col-12 mt-5">
                      <button type="submit" className="btn btn-danger w-100 py-3 fw-black tracking-widest shadow-sm" disabled={submitting}>
                        {submitting ? (
                          <span className="spinner-border spinner-border-sm me-2"></span>
                        ) : (
                          <>CONFIRM SCHEDULE <i className="bi bi-send-fill ms-2"></i></>
                        )}
                      </button>
                    </div>

                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        .universal-layout-wrapper { display: flex; min-height: 100vh; background-color: #050505; color: #e0e0e0; }
        
        .main-viewport-fluid { flex-grow: 1; transition: 0.3s; width: 100%; }

        @media (min-width: 992px) {
          .main-viewport-fluid { margin-left: 260px; }
        }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 11px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        .tracking-wider { letter-spacing: 1px; }
        .tracking-widest { letter-spacing: 2px; }
        
        .custom-input {
          background-color: transparent !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          color: white !important;
          transition: 0.3s;
          height: 48px;
        }
        
        .custom-input:focus {
          border-color: #dc3545 !important;
          background-color: rgba(220, 53, 69, 0.02) !important;
          box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.1);
        }

        .color-scheme-dark::-webkit-calendar-picker-indicator { filter: invert(1); }
        .hover-effect:hover { background: #dc3545 !important; border-color: #dc3545 !important; }
        
        select.custom-input option { background: #0f172a; color: white; }
      `}</style>
    </div>
  );
};

export default AddShow;