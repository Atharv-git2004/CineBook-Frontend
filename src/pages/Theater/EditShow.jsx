import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";
import TheaterSidebar from "../../components/TheaterSidebar";

const EditShow = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [showData, setShowData] = useState({
    movie: "",
    ticketPrice: "",
    date: "",
    time: "",
    screenName: ""
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Current date to block past scheduling
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [showRes, moviesRes] = await Promise.all([
          API.get(`/shows/${id}`),
          API.get("/movies")
        ]);

        const show = showRes.data;
        setShowData({
          movie: show.movie?._id || show.movie,
          ticketPrice: show.ticketPrice,
          date: show.date.split("T")[0],
          time: show.time,
          screenName: show.screenName
        });

        setMovies(moviesRes.data);
      } catch (error) {
        console.error("Fetch error:", error);
        alert("Failed to load show data!");
        navigate("/theater/manage-shows");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleChange = (e) => {
    setShowData({ ...showData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await API.put(`/shows/${id}`, showData);
      alert("Show updated successfully! 🎬");
      navigate("/theater/manage-shows");
    } catch (error) {
      alert(error.response?.data?.message || "Update failed!");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="spinner-border text-danger" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  return (
    <div className="universal-layout-root">
      <TheaterSidebar />

      <main className="fluid-main-content py-4 py-lg-5">
        <div className="container-fluid px-3 px-md-5" style={{ maxWidth: "1000px" }}>
          
          {/* Header Section */}
          <div className="d-flex flex-column flex-sm-row align-items-sm-center mb-5 gap-3">
            <button 
                onClick={() => navigate(-1)} 
                className="btn btn-dark border-secondary border-opacity-25 rounded-circle shadow-sm action-hover flex-shrink-0"
                style={{ width: '45px', height: '45px' }}
            >
              <i className="bi bi-arrow-left"></i>
            </button>
            <div>
              <h2 className="fw-black text-white mb-0 text-uppercase tracking-tighter display-6">Edit <span className="text-danger">Showtime</span></h2>
              <p className="text-secondary small fw-bold mb-0 opacity-75 tracking-widest">MODIFY SCREENING PARAMETERS</p>
            </div>
          </div>

          {/* Form Card */}
          <div className="card border-0 rounded-4 overflow-hidden shadow-lg" style={{ background: "#0f172a", border: "1px solid #1e293b !important" }}>
            <div className="card-body p-4 p-lg-5">
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  
                  {/* Select Movie */}
                  <div className="col-12">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-wider">Target Movie</label>
                    <div className="input-group">
                      <span className="input-group-text bg-dark border-secondary border-opacity-25 text-danger"><i className="bi bi-film"></i></span>
                      <select 
                        name="movie" 
                        className="form-select bg-transparent border-secondary border-opacity-25 text-white py-2 shadow-none" 
                        value={showData.movie} 
                        onChange={handleChange} 
                        required
                      >
                        <option value="" className="bg-dark">Select a movie</option>
                        {movies.map(m => (
                          <option key={m._id} value={m._id} className="bg-dark">{m.title} ({m.language})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Screen Name */}
                  <div className="col-lg-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-wider">Auditorium / Screen</label>
                    <input 
                      type="text" 
                      name="screenName" 
                      className="form-control bg-transparent border-secondary border-opacity-25 text-white py-2 shadow-none" 
                      placeholder="e.g. Screen 1"
                      value={showData.screenName} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>

                  {/* Ticket Price */}
                  <div className="col-lg-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-wider">Ticket Rate (INR)</label>
                    <div className="input-group">
                      <span className="input-group-text bg-dark border-secondary border-opacity-25 text-success">₹</span>
                      <input 
                        type="number" 
                        name="ticketPrice" 
                        className="form-control bg-transparent border-secondary border-opacity-25 text-white py-2 shadow-none" 
                        value={showData.ticketPrice} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  {/* Date and Time */}
                  <div className="col-lg-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-wider">Scheduled Date</label>
                    <input 
                      type="date" 
                      name="date" 
                      min={today} 
                      className="form-control bg-transparent border-secondary border-opacity-25 text-white py-2 shadow-none color-scheme-dark" 
                      value={showData.date} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>
                  <div className="col-lg-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-wider">Start Time</label>
                    <input 
                      type="time" 
                      name="time" 
                      className="form-control bg-transparent border-secondary border-opacity-25 text-white py-2 shadow-none color-scheme-dark" 
                      value={showData.time} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>

                  {/* Submit Actions */}
                  <div className="col-12 mt-5">
                    <button 
                        type="submit" 
                        className="btn btn-danger w-100 py-3 fw-black tracking-widest text-uppercase shadow-sm" 
                        disabled={updating}
                    >
                      {updating ? (
                        <span className="spinner-border spinner-border-sm me-2"></span>
                      ) : (
                        <>SAVE CHANGES <i className="bi bi-check2-all ms-2"></i></>
                      )}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => navigate(-1)}
                        className="btn btn-link w-100 mt-2 text-secondary text-decoration-none small opacity-75 hover-opacity-100"
                    >
                        Discard Changes
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .universal-layout-root {
          display: flex;
          background-color: #050505;
          min-height: 100vh;
          color: #e0e0e0;
        }

        .fluid-main-content {
          flex-grow: 1;
          transition: all 0.3s ease;
          width: 100%;
        }

        /* Sidebar Responsive Spacing */
        @media (min-width: 992px) {
          .fluid-main-content { margin-left: 260px; }
        }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 11px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        .tracking-wider { letter-spacing: 1px; }
        .tracking-widest { letter-spacing: 2px; }

        .action-hover:hover { 
          transform: translateY(-2px); 
          background: #dc3545 !important; 
          border-color: #dc3545 !important; 
        }

        .color-scheme-dark::-webkit-calendar-picker-indicator { 
          filter: invert(1); 
          cursor: pointer;
        }

        .form-control, .form-select {
          transition: border-color 0.3s ease, background-color 0.3s ease;
        }

        .form-control:focus, .form-select:focus { 
          border-color: #dc3545 !important; 
          background-color: rgba(220, 53, 69, 0.05) !important;
          color: white !important;
        }

        .hover-opacity-100:hover {
          opacity: 1 !important;
          color: #fff !important;
        }

        select option {
          background-color: #0f172a;
          color: white;
        }
      `}</style>
    </div>
  );
};

export default EditShow;