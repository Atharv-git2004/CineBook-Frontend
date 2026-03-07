import React, { useState, useEffect } from "react";
import API from "../../api";
import AdminSidebar from "../../components/AdminSidebar";

const ManageMoviesAdmin = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
    genre: "",
    language: "",
    duration: "",
    posterUrl: "",
    bannerUrl: "",
    trailerUrl: "",
    releaseDate: "",
    isUpcoming: false
  });

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await API.get("/movies");
      setMovies(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching movies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this movie? This action cannot be undone.")) return;
    try {
      await API.delete(`/movies/${id}`);
      alert("Movie removed successfully! 🗑️");
      setMovies((prev) => prev.filter((movie) => movie._id !== id));
    } catch (error) {
      alert("Delete failed: " + (error.response?.data?.message || "Internal Server Error"));
    }
  };

  const handleEditClick = (movie) => {
    setSelectedMovie(movie);
    setEditFormData({
      title: movie.title || "",
      description: movie.description || "",
      genre: Array.isArray(movie.genre) ? movie.genre.join(", ") : movie.genre,
      language: movie.language || "",
      duration: movie.duration || "",
      posterUrl: movie.posterUrl || "",
      bannerUrl: movie.bannerUrl || "",
      trailerUrl: movie.trailerUrl || "",
      releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : "",
      isUpcoming: movie.isUpcoming || false
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        ...editFormData,
        genre: editFormData.genre.split(',').map(g => g.trim()).filter(g => g !== "")
      };

      await API.put(`/movies/${selectedMovie._id}`, updatedData);
      alert("Movie updated successfully! ✨");
      setShowEditModal(false);
      fetchMovies(); 
    } catch (error) {
      alert("Update failed: " + (error.response?.data?.message || "Internal Server Error"));
    }
  };

  if (loading) {
    return (
      <div className="d-flex bg-black vh-100 align-items-center justify-content-center text-white">
        <div className="spinner-border text-danger me-3" role="status"></div>
        <h3 className="fw-black text-uppercase tracking-tighter">Synchronizing Database...</h3>
      </div>
    );
  }

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 overflow-x-hidden">
      <AdminSidebar />
      
      {/* Fluid Main Content Area */}
      <main className="flex-grow-1 p-2 p-sm-3 p-md-4 p-xl-5 main-content-shift">
        <div className="container-fluid px-0 px-md-2">
          <header className="mb-4 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-4">
            <div>
              <h2 className="fw-black text-white mb-1 text-uppercase display-6">🎬 Manage <span className="text-danger">Movies</span></h2>
              <p className="text-secondary small fw-bold tracking-widest mb-0 opacity-75">CENTRALIZED CONTENT CONTROL</p>
            </div>
            <div className="d-flex align-items-center bg-dark px-3 py-2 rounded-pill border border-white border-opacity-10">
              <span className="text-secondary x-small fw-black text-uppercase me-2">Catalog Size</span>
              <span className="badge bg-danger rounded-pill">{movies.length}</span>
            </div>
          </header>

          <div className="card shadow-2xl border-0 rounded-4 bg-dark bg-opacity-50 text-white overflow-hidden">
            <div className="table-responsive custom-scrollbar">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="bg-black text-secondary x-small text-uppercase tracking-widest border-bottom border-white border-opacity-10">
                    <th className="ps-4 py-4">Production Details</th>
                    <th className="py-4 d-none d-lg-table-cell">Metadata</th>
                    <th className="py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {movies.map((movie) => (
                    <tr key={movie._id} className="border-bottom border-white border-opacity-5 transition-all">
                      <td className="ps-4 py-3">
                        <div className="d-flex align-items-center">
                          <img 
                            src={movie.posterUrl} 
                            alt={movie.title} 
                            className="rounded shadow-sm me-3 d-none d-sm-block"
                            style={{ width: "50px", height: "75px", objectFit: "cover", border: "1px solid #222" }}
                            onError={(e) => { e.target.src = "https://via.placeholder.com/50x75?text=NA"; }}
                          />
                          <div>
                            <div className="fw-black text-white fs-6 mb-1">{movie.title}</div>
                            <div className="text-secondary x-small d-flex flex-wrap gap-2">
                              <span>{movie.language}</span>
                              <span className="text-danger">|</span>
                              <span>{movie.duration} min</span>
                            </div>
                            <div className="d-lg-none mt-2">
                               <span className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 x-small">
                                 {Array.isArray(movie.genre) ? movie.genre[0] : movie.genre}
                               </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 d-none d-lg-table-cell">
                        <div className="text-info x-small fw-black text-uppercase mb-1">Genre Highlights</div>
                        <div className="text-white small opacity-75">
                          {Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(", ") : movie.genre}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="d-flex justify-content-center gap-2">
                          <button 
                            onClick={() => handleEditClick(movie)}
                            className="btn btn-dark btn-sm rounded-pill px-3 px-xl-4 border border-white border-opacity-10 active-scale transition-all"
                          >
                            <i className="bi bi-pencil-square text-info"></i>
                            <span className="d-none d-xl-inline ms-2 x-small fw-black text-uppercase">Modify</span>
                          </button>
                          <button 
                            onClick={() => handleDelete(movie._id)}
                            className="btn btn-dark btn-sm rounded-pill px-3 px-xl-4 border border-white border-opacity-10 active-scale transition-all"
                          >
                            <i className="bi bi-trash3-fill text-danger"></i>
                            <span className="d-none d-xl-inline ms-2 x-small fw-black text-uppercase">Purge</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* --- RESPONSIVE MODAL --- */}
      {showEditModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.9)", backdropFilter: "blur(5px)", zIndex: 1060 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered px-2 px-sm-3">
            <div className="modal-content bg-dark text-white border-0 shadow-2xl rounded-5 overflow-hidden">
              <div className="modal-header border-bottom border-white border-opacity-10 p-4 bg-black">
                <h5 className="modal-title fw-black text-uppercase tracking-tighter">Update <span className="text-danger">Production</span></h5>
                <button type="button" className="btn-close btn-close-white shadow-none" onClick={() => setShowEditModal(false)}></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="modal-body p-4 custom-scrollbar" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <div className="row g-3 g-md-4">
                    <div className="col-12">
                      <label className="edit-label">Production Title</label>
                      <input type="text" className="edit-input" value={editFormData.title} 
                        onChange={(e) => setEditFormData({...editFormData, title: e.target.value})} required />
                    </div>
                    
                    <div className="col-md-6">
                      <label className="edit-label">Primary Genres</label>
                      <input type="text" className="edit-input" value={editFormData.genre} 
                        onChange={(e) => setEditFormData({...editFormData, genre: e.target.value})} placeholder="e.g. Noir, Sci-Fi" required />
                    </div>

                    <div className="col-md-6">
                      <label className="edit-label">Audio Language</label>
                      <input type="text" className="edit-input" value={editFormData.language} 
                        onChange={(e) => setEditFormData({...editFormData, language: e.target.value})} required />
                    </div>

                    <div className="col-6 col-md-4">
                      <label className="edit-label">Runtime (Minutes)</label>
                      <input type="number" className="edit-input" value={editFormData.duration} 
                        onChange={(e) => setEditFormData({...editFormData, duration: e.target.value})} required />
                    </div>

                    <div className="col-6 col-md-8">
                      <label className="edit-label">Market Release Date</label>
                      <input type="date" className="edit-input" value={editFormData.releaseDate} 
                        onChange={(e) => setEditFormData({...editFormData, releaseDate: e.target.value})} required />
                    </div>

                    <div className="col-md-6">
                      <label className="edit-label">Poster Asset URL</label>
                      <input type="text" className="edit-input" value={editFormData.posterUrl} 
                        onChange={(e) => setEditFormData({...editFormData, posterUrl: e.target.value})} required />
                    </div>

                    <div className="col-md-6">
                      <label className="edit-label">Wide Banner Asset URL</label>
                      <input type="text" className="edit-input" value={editFormData.bannerUrl} 
                        onChange={(e) => setEditFormData({...editFormData, bannerUrl: e.target.value})} />
                    </div>

                    <div className="col-12">
                      <label className="edit-label">Production Synopsis</label>
                      <textarea className="edit-input" rows="3" value={editFormData.description} 
                        onChange={(e) => setEditFormData({...editFormData, description: e.target.value})} required></textarea>
                    </div>

                    <div className="col-12">
                      <div className="form-check form-switch bg-black bg-opacity-40 p-3 rounded-4 border border-white border-opacity-5">
                        <input className="form-check-input ms-0 me-3" type="checkbox" checked={editFormData.isUpcoming} 
                          onChange={(e) => setEditFormData({...editFormData, isUpcoming: e.target.checked})} id="editUpcoming" />
                        <label className="form-check-label text-warning x-small fw-black text-uppercase" htmlFor="editUpcoming">Set as Upcoming Release</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top border-white border-opacity-10 p-4 bg-black">
                  <button type="button" className="btn btn-outline-secondary rounded-pill px-4 x-small fw-black text-uppercase" onClick={() => setShowEditModal(false)}>Discard</button>
                  <button type="submit" className="btn btn-danger rounded-pill px-5 x-small fw-black text-uppercase">Commit Updates</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-widest { letter-spacing: 2px; }
        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7); }

        /* Sidebar Logic */
        @media (min-width: 992px) {
          .main-content-shift {
            margin-left: 260px;
            width: calc(100% - 260px);
          }
        }

        .edit-label { font-size: 10px; font-weight: 800; color: #6c757d; text-transform: uppercase; margin-bottom: 6px; display: block; }
        .edit-input { 
          background: #0a0a0a; border: 1px solid #222; color: white; 
          width: 100%; padding: 14px; border-radius: 12px; font-size: 14px; transition: 0.3s;
        }
        .edit-input:focus { outline: none; border-color: #dc3545; box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.1); }
        
        .transition-all { transition: all 0.2s ease-in-out; }
        .active-scale:active { transform: scale(0.95); }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

export default ManageMoviesAdmin;