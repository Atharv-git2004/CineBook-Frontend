import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api"; 
import TheaterSidebar from "../../components/TheaterSidebar";

const ManageShows = () => {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchShows = useCallback(async () => {
    try {
      setLoading(true);
      const response = await API.get("/shows/my-shows"); 
      
      if (response.data) {
        const showData = Array.isArray(response.data) ? response.data : (response.data.shows || []);
        setShows(showData);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      if (error.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchShows();
  }, [fetchShows]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this show? ⚠️")) {
      try {
        await API.delete(`/shows/${id}`);
        setShows(prev => prev.filter((show) => show._id !== id));
      } catch (error) {
        alert("Failed to delete the show.");
      }
    }
  };

  if (loading) return (
    <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="text-center">
        <div className="spinner-border text-danger mb-3" style={{ width: '3rem', height: '3rem' }}></div>
        <p className="text-secondary small fw-bold tracking-widest text-uppercase">Fetching Schedules...</p>
      </div>
    </div>
  );

  return (
    <div className="universal-wrapper">
      <TheaterSidebar />
      
      <main className="main-content-fluid">
        <div className="container-fluid py-4 px-3 px-xl-5">
          
          {/* Responsive Header */}
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-4 mb-5 mt-2">
            <div className="header-text">
              <h2 className="fw-black text-white mb-1 tracking-tighter display-5 text-uppercase">
                Show <span className="text-danger">Scheduler</span>
              </h2>
              <div className="d-flex align-items-center gap-2">
                <span className="h-px bg-danger d-inline-block" style={{ width: '40px', height: '2px' }}></span>
                <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75 mb-0">
                  Timeline Management
                </p>
              </div>
            </div>
            
            <button 
              className="btn btn-danger px-4 py-3 fw-black tracking-widest rounded-3 shadow-lg d-flex align-items-center justify-content-center transition-all"
              onClick={() => navigate("/theater/add-show")}
              style={{ fontSize: '12px' }}
            >
              <i className="bi bi-plus-circle-fill me-2 fs-5"></i> ADD NEW SHOW
            </button>
          </div>

          {/* Table Card */}
          <div className="card bg-dark border-0 rounded-4 shadow-2xl overflow-hidden" style={{ background: "#0a0a0a" }}>
            <div className="table-responsive custom-scrollbar">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead className="text-secondary border-bottom border-white border-opacity-10">
                  <tr className="x-small text-uppercase tracking-widest fw-bold">
                    <th className="ps-4 py-4">Cinematic Details</th>
                    <th>Screen</th>
                    <th>Date & Time</th>
                    <th>Pricing</th>
                    <th>Status</th>
                    <th className="text-center pe-4">Management</th>
                  </tr>
                </thead>
                <tbody>
                  {shows && shows.length > 0 ? (
                    shows.map((show) => {
                      const showDate = show.date ? new Date(show.date) : null;
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const isExpired = showDate && showDate < today;
                      
                      return (
                        <tr key={show._id} className={`border-bottom border-white border-opacity-5 transition-all ${isExpired ? 'opacity-40 grayscale' : ''}`}>
                          <td className="ps-4 py-3">
                            <div className="d-flex align-items-center">
                              <div className="movie-mini-poster rounded-3 me-3 shadow-sm bg-dark d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0">
                                 {show.movie?.posterUrl ? (
                                   <img src={show.movie.posterUrl} alt="" className="w-100 h-100 object-fit-cover" />
                                 ) : (
                                   <i className="bi bi-film text-danger opacity-50 fs-4"></i>
                                 )}
                              </div>
                              <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                <div className="fw-bold text-white mb-0 text-truncate">{show.movie?.title || "Untitled Content"}</div>
                                <div className="text-danger x-small fw-bold opacity-75">
                                  {show.movie?.language || "Global"} • {show.movie?.genre ? (Array.isArray(show.movie.genre) ? show.movie.genre[0] : show.movie.genre) : "General"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-screen text-info">
                              {show.screenName || "Main Hall"}
                            </span>
                          </td>
                          <td>
                            <div className="fw-bold small text-white">
                              {showDate && !isNaN(showDate) ? showDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "TBA"}
                            </div>
                            <div className="text-secondary x-small fw-bold">
                              <i className="bi bi-clock me-1"></i> {show.time}
                            </div>
                          </td>
                          <td>
                            <div className="fw-black text-success small">₹{show.ticketPrice}</div>
                          </td>
                          <td>
                            {isExpired ? (
                              <span className="badge-status expired">EXPIRED</span>
                            ) : (
                              <span className="badge-status upcoming animate-pulse">UPCOMING</span>
                            )}
                          </td>
                          <td className="text-center pe-4">
                            <div className="d-flex justify-content-center gap-3">
                              <button className="btn-action edit" onClick={() => navigate(`/theater/edit-show/${show._id}`)}>
                                <i className="bi bi-pencil-square"></i>
                              </button>
                              <button className="btn-action delete" onClick={() => handleDelete(show._id)}>
                                <i className="bi bi-trash3-fill"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-5">
                        <i className="bi bi-calendar-x text-secondary display-1 d-block mb-3 opacity-10"></i>
                        <h6 className="text-secondary fw-bold tracking-widest text-uppercase">No Active Schedules</h6>
                        <button className="btn btn-link text-danger text-decoration-none x-small fw-black p-0 mt-2" onClick={() => navigate("/theater/add-show")}>
                          INITIALIZE FIRST SHOW
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .universal-wrapper { display: flex; background-color: #050505; min-height: 100vh; width: 100%; color: #e0e0e0; overflow-x: hidden; }
        .main-content-fluid { flex-grow: 1; width: 100%; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }

        @media (min-width: 992px) { .main-content-fluid { margin-left: 260px; } }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -2px; }
        
        .movie-mini-poster { width: 45px; height: 65px; border: 1px solid rgba(255,255,255,0.05); }

        .badge-screen { 
          background: rgba(13, 202, 240, 0.05); 
          padding: 4px 10px; 
          border-radius: 6px; 
          font-size: 10px; 
          font-weight: 800;
          border: 1px solid rgba(13, 202, 240, 0.1);
        }

        .badge-status {
          font-size: 9px;
          font-weight: 900;
          padding: 4px 12px;
          border-radius: 50px;
          letter-spacing: 1px;
        }
        .badge-status.upcoming { background: rgba(25, 135, 84, 0.1); color: #198754; border: 1px solid rgba(25, 135, 84, 0.2); }
        .badge-status.expired { background: rgba(255, 255, 255, 0.05); color: #6c757d; border: 1px solid rgba(255, 255, 255, 0.1); }

        .btn-action { 
          width: 38px; height: 38px; border-radius: 10px; border: none; 
          display: flex; align-items: center; justify-content: center; 
          transition: 0.3s; background: rgba(255,255,255,0.03); 
          font-size: 1.1rem;
        }
        .btn-action.edit { color: #0dcaf0; }
        .btn-action.delete { color: #dc3545; }
        .btn-action:hover { background: rgba(255,255,255,0.08); transform: translateY(-3px); }

        .grayscale { filter: grayscale(1); }
        .transition-all { transition: all 0.2s ease-in-out; }
        .animate-pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }

        @media (max-width: 991px) {
          .display-5 { font-size: 2.2rem; }
          .header-text { text-align: center; }
          .btn-danger { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ManageShows;