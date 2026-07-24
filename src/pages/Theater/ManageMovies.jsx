import React, { useState, useEffect, useMemo } from "react";
import API from "../../api";
import TheaterSidebar from "../../components/TheaterSidebar";

const ManageMovies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentMovie, setCurrentMovie] = useState(null);

  // Fetch movie list from server
  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await API.get("/movies");
      setMovies(Array.isArray(response.data) ? response.data : response.data.movies || []);
    } catch (error) {
      console.error("Error fetching movies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  // Toggle Featured status or visibility
  const handleToggleStatus = async (id, field, currentValue) => {
    try {
      await API.put(`/movies/${id}`, { [field]: !currentValue });
      setMovies((prev) => prev.map((m) => (m._id === id ? { ...m, [field]: !currentValue } : m)));
    } catch (error) {
      console.error("Status Update Error:", error);
      alert("Failed to update status.");
    }
  };

  // Delete movie from database
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this movie? This action cannot be undone. ⚠️")) {
      try {
        await API.delete(`/movies/${id}`);
        setMovies((prev) => prev.filter((m) => m._id !== id));
      } catch (error) {
        alert("Delete operation failed.");
      }
    }
  };

  // Cast Management Logic
  const handleCastChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCast = [...currentMovie.cast];
    updatedCast[index][name] = value;
    setCurrentMovie({ ...currentMovie, cast: updatedCast });
  };

  const addCastMember = () => {
    const updatedCast = currentMovie.cast ? [...currentMovie.cast] : [];
    updatedCast.push({ name: "", roleName: "", image: "" });
    setCurrentMovie({ ...currentMovie, cast: updatedCast });
  };

  const removeCastMember = (index) => {
    const updatedCast = currentMovie.cast.filter((_, i) => i !== index);
    setCurrentMovie({ ...currentMovie, cast: updatedCast });
  };

  const openEditModal = (movie) => {
    setCurrentMovie({
      ...movie,
      cast: Array.isArray(movie.cast) ? [...movie.cast] : [],
    });
    setShowEditModal(true);
  };

  // Update movie information
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...currentMovie,
        genre:
          typeof currentMovie.genre === "string" ? currentMovie.genre.split(",").map((g) => g.trim()) : currentMovie.genre,
      };

      const response = await API.put(`/movies/${currentMovie._id}`, payload);

      if (response.status === 200) {
        setMovies((prev) => prev.map((m) => (m._id === currentMovie._id ? response.data.data || response.data : m)));
        setShowEditModal(false);
        alert("Information updated successfully! ✅");
      }
    } catch (error) {
      console.error("Update Error:", error);
      alert("Update failed.");
    }
  };

  // Performance Optimization: useMemo prevents recalculating this array on every render
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => movie.title?.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [movies, searchTerm]);

  if (loading)
    return (
      <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
        <div className="spinner-border text-danger" style={{ width: "3rem", height: "3rem" }}></div>
      </div>
    );

  return (
    <div className="universal-admin-wrapper">
      <TheaterSidebar />

      <main className="main-content-fluid">
        <div className="container-fluid py-4 px-3 px-lg-5">
          {/* Header & Search Bar */}
          <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-end gap-4 mb-5 mt-2">
            <div>
              <h2 className="fw-black text-white mb-1 tracking-tighter display-5 text-uppercase">
                Movie <span className="text-danger">Database</span>
              </h2>
              <div className="d-flex align-items-center gap-2">
                <span className="h-px bg-danger d-inline-block" style={{ width: "30px", height: "3px" }}></span>
                <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75 mb-0">
                  Master Content Management
                </p>
              </div>
            </div>

            <div className="search-wrapper">
              <div className="input-group shadow-sm">
                <span className="input-group-text bg-dark border-0 text-secondary pe-0">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-dark border-0 text-white px-3 py-3 shadow-none custom-placeholder"
                  placeholder="Filter by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="card bg-dark border-0 rounded-4 shadow-2xl overflow-hidden" style={{ background: "#0a0a0a" }}>
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead className="text-secondary border-bottom border-secondary border-opacity-10">
                  <tr className="x-small text-uppercase fw-bold tracking-wider">
                    <th className="ps-4 py-4">Cinematic Profile</th>
                    <th>Featured</th>
                    <th>Language</th>
                    <th>Availability</th>
                    <th className="text-center pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovies.length > 0 ? (
                    filteredMovies.map((movie) => (
                      <tr key={movie._id} className="border-bottom border-white border-opacity-5 transition-all">
                        <td className="ps-4 py-3">
                          <div className="d-flex align-items-center">
                            <img
                              src={movie.posterUrl || movie.poster}
                              className="rounded-3 me-3 flex-shrink-0 shadow-sm"
                              style={{ width: "50px", height: "75px", objectFit: "cover", backgroundColor: "#1a1a1a" }}
                              alt={movie.title}
                              loading="lazy" // Optimized image loading
                              decoding="async" // Non-blocking rendering
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/50x75?text=N/A";
                              }}
                            />
                            <div className="text-truncate" style={{ maxWidth: "250px" }}>
                              <div className="fw-bold text-white mb-1 text-truncate fs-6">{movie.title}</div>
                              <div className="text-danger x-small fw-bold opacity-75">
                                {Array.isArray(movie.genre) ? movie.genre.join(" • ") : movie.genre}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="form-check form-switch ms-2">
                            <input
                              className="form-check-input custom-switch shadow-none"
                              type="checkbox"
                              checked={movie.isFeatured || false}
                              onChange={() => handleToggleStatus(movie._id, "isFeatured", movie.isFeatured)}
                            />
                          </div>
                        </td>
                        <td className="text-secondary small fw-bold">{movie.language}</td>
                        <td>
                          {movie.isUpcoming ? (
                            <span className="badge-custom bg-warning-soft text-warning">UPCOMING</span>
                          ) : (
                            <span className="badge-custom bg-success-soft text-success">ACTIVE</span>
                          )}
                        </td>
                        <td className="text-center pe-4">
                          <div className="d-flex justify-content-center gap-3">
                            <button className="btn-action edit" onClick={() => openEditModal(movie)} title="Edit Movie">
                              <i className="bi bi-pencil-square"></i>
                            </button>
                            <button
                              className="btn-action delete"
                              onClick={() => handleDelete(movie._id)}
                              title="Delete Movie"
                            >
                              <i className="bi bi-trash3-fill"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-5">
                        <i className="bi bi-inbox text-secondary display-4 d-block mb-3 opacity-25"></i>
                        <span className="text-secondary small fw-bold tracking-widest">ZERO MOVIES FOUND</span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* --- EDIT MODAL --- */}
      {showEditModal && currentMovie && (
        <div
          className="modal fade show d-block p-0"
          style={{ background: "rgba(0,0,0,0.9)", backdropFilter: "blur(12px)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-xl modal-dialog-centered px-3">
            <div
              className="modal-content border-0 rounded-4 overflow-hidden shadow-2xl"
              style={{ background: "#111418", color: "#fff" }}
            >
              <div className="modal-header border-bottom border-white border-opacity-10 p-4 bg-black bg-opacity-25">
                <h5 className="modal-title fw-black tracking-tighter">
                  SYNCHRONIZE <span className="text-danger">METADATA</span>
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white shadow-none"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="modal-body p-4 p-lg-5 custom-modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                  <div className="row g-4">
                    <div className="col-12 col-xl-8">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">
                            Movie Title
                          </label>
                          <input
                            type="text"
                            className="form-control custom-input py-3"
                            value={currentMovie.title || ""}
                            onChange={(e) => setCurrentMovie({ ...currentMovie, title: e.target.value })}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">
                            Genre (Tags)
                          </label>
                          <input
                            type="text"
                            className="form-control custom-input py-3"
                            placeholder="Action, Thriller"
                            value={
                              Array.isArray(currentMovie.genre) ? currentMovie.genre.join(", ") : currentMovie.genre || ""
                            }
                            onChange={(e) => setCurrentMovie({ ...currentMovie, genre: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">
                            Primary Language
                          </label>
                          <input
                            type="text"
                            className="form-control custom-input py-3"
                            value={currentMovie.language || ""}
                            onChange={(e) => setCurrentMovie({ ...currentMovie, language: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">
                            Duration (mins)
                          </label>
                          <input
                            type="number"
                            className="form-control custom-input py-3"
                            value={currentMovie.duration || ""}
                            onChange={(e) => setCurrentMovie({ ...currentMovie, duration: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">
                            Release Date
                          </label>
                          <input
                            type="date"
                            className="form-control custom-input py-3 color-scheme-dark"
                            value={currentMovie.releaseDate?.split("T")[0] || ""}
                            onChange={(e) => setCurrentMovie({ ...currentMovie, releaseDate: e.target.value })}
                          />
                        </div>
                        <div className="col-12">
                          <label className="x-small fw-bold text-secondary mb-1 tracking-widest uppercase">Synopsis</label>
                          <textarea
                            rows="4"
                            className="form-control custom-input py-3"
                            value={currentMovie.description || ""}
                            onChange={(e) => setCurrentMovie({ ...currentMovie, description: e.target.value })}
                          ></textarea>
                        </div>
                      </div>
                    </div>

                    {/* Cast Section Inside Modal */}
                    <div className="col-12 col-xl-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <label className="x-small fw-bold text-danger tracking-widest">CAST & CREW</label>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger py-1 px-3 x-small fw-bold rounded-pill"
                          onClick={addCastMember}
                        >
                          + ADD
                        </button>
                      </div>
                      <div className="cast-scroll-area pe-2" style={{ maxHeight: "400px", overflowY: "auto" }}>
                        {currentMovie.cast?.map((person, index) => (
                          <div
                            key={index}
                            className="cast-card mb-3 p-3 rounded-3 bg-black bg-opacity-40 border border-white border-opacity-5 position-relative"
                          >
                            <i
                              className="bi bi-x-circle-fill text-danger position-absolute top-0 end-0 m-2 pointer fs-5"
                              onClick={() => removeCastMember(index)}
                              style={{ cursor: "pointer" }}
                            ></i>
                            <div className="mb-2">
                              <input
                                type="text"
                                name="name"
                                placeholder="Actor Name"
                                className="form-control custom-input py-1 x-small"
                                value={person.name || ""}
                                onChange={(e) => handleCastChange(index, e)}
                              />
                            </div>
                            <div className="mb-2">
                              <input
                                type="text"
                                name="roleName"
                                placeholder="Role/Character"
                                className="form-control custom-input py-1 x-small"
                                value={person.roleName || ""}
                                onChange={(e) => handleCastChange(index, e)}
                              />
                            </div>
                            <input
                              type="text"
                              name="image"
                              placeholder="Photo URL"
                              className="form-control custom-input py-1 x-small"
                              value={person.image || ""}
                              onChange={(e) => handleCastChange(index, e)}
                            />
                          </div>
                        ))}
                        {(!currentMovie.cast || currentMovie.cast.length === 0) && (
                          <p className="text-secondary x-small text-center py-4">No cast members added.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top border-white border-opacity-5 p-4 bg-black bg-opacity-25">
                  <button
                    type="button"
                    className="btn btn-link text-secondary text-decoration-none fw-bold me-auto"
                    onClick={() => setShowEditModal(false)}
                  >
                    DISCARD
                  </button>
                  <button type="submit" className="btn btn-danger px-5 py-3 fw-black tracking-widest rounded-3 shadow-lg">
                    SYNC UPDATES
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .universal-admin-wrapper { display: flex; min-height: 100vh; background-color: #050505; }
        .main-content-fluid { flex-grow: 1; transition: 0.3s; width: 100%; }
        
        @media (min-width: 992px) {
          .main-content-fluid { margin-left: 260px; }
          .search-wrapper { width: 400px; }
        }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 11px; }
        .tracking-wider { letter-spacing: 1.5px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -2px; }

        .custom-input { 
          background: #16191f !important; 
          border: 1px solid rgba(255,255,255,0.05) !important; 
          color: white !important; 
          transition: 0.3s;
        }
        .custom-input:focus { border-color: #dc3545 !important; box-shadow: 0 0 15px rgba(220,53,69,0.1) !important; }
        .custom-placeholder::placeholder { color: rgba(255,255,255,0.3); font-weight: bold; font-size: 12px; text-transform: uppercase; }

        .btn-action { 
          width: 42px; 
          height: 42px; 
          border-radius: 12px; 
          border: none; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(255,255,255,0.03);
          font-size: 1.2rem;
        }
        .btn-action.edit { color: #0dcaf0; }
        .btn-action.delete { color: #dc3545; }
        .btn-action:hover { transform: translateY(-3px); background: rgba(255,255,255,0.1); }

        .badge-custom { 
          font-size: 10px; 
          font-weight: 800; 
          padding: 6px 12px; 
          border-radius: 6px; 
          letter-spacing: 1px;
        }
        .bg-success-soft { background: rgba(25, 135, 84, 0.1); }
        .bg-warning-soft { background: rgba(255, 193, 7, 0.1); }

        .custom-switch { cursor: pointer; height: 1.5rem; width: 3rem; background-color: #333; border: none; }
        .custom-switch:checked { background-color: #dc3545; }

        .custom-modal-body::-webkit-scrollbar, .cast-scroll-area::-webkit-scrollbar { width: 4px; }
        .custom-modal-body::-webkit-scrollbar-thumb, .cast-scroll-area::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }

        .color-scheme-dark::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.5; }
        
        .transition-all { transition: all 0.2s ease; }
        .table-hover tbody tr:hover { background-color: rgba(255,255,255,0.02) !important; }
      `}</style>
    </div>
  );
};

export default ManageMovies;
