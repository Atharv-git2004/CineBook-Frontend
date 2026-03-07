import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";

const EditMovie = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [movie, setMovie] = useState({
    title: "",
    description: "",
    posterUrl: "",
    trailerUrl: "",
    genre: "",
    duration: "",
    language: "",
    releaseDate: ""
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const { data } = await API.get(`/movies/${id}`);
        if (data.releaseDate) {
          data.releaseDate = new Date(data.releaseDate).toISOString().split('T')[0];
        }
        setMovie(data);
      } catch (error) {
        console.error("Error fetching movie:", error);
        alert("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };
    fetchMovieDetails();
  }, [id]);

  const handleChange = (e) => {
    setMovie({ ...movie, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await API.put(`/movies/${id}`, movie);
      alert("Movie updated successfully! 🎞️");
      navigate("/admin/manage-movies"); 
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="spinner-grow text-danger" role="status"></div>
    </div>
  );

  return (
    <div className="universal-edit-container py-4 py-lg-5">
      <div className="container-fluid px-3 px-lg-5" style={{ maxWidth: "1400px" }}>
        
        {/* Navigation & Header */}
        <div className="mb-5">
            <button className="btn btn-link text-secondary text-decoration-none p-0 mb-3 hover-red transition-all" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left me-2"></i> RETURN TO FLEET
            </button>
            <h2 className="fw-black text-white display-5 tracking-tighter text-uppercase">
              Edit <span className="text-danger">Movie Profile</span>
            </h2>
            <div className="h-px bg-danger opacity-25 mt-2" style={{ width: '60px', height: '4px' }}></div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row g-4 g-xl-5">
            
            {/* Primary Editor: Form Fields */}
            <div className="col-lg-7 col-xl-8">
              <div className="card bg-dark border-0 rounded-4 p-4 p-md-5 shadow-lg" style={{ background: "#0f172a" }}>
                <div className="row g-4">
                  <div className="col-12">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Global Title</label>
                    <input type="text" name="title" className="form-control custom-input py-3 shadow-none" 
                      value={movie.title} onChange={handleChange} required />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Genre Category</label>
                    <input type="text" name="genre" className="form-control custom-input py-3 shadow-none" 
                      value={movie.genre} onChange={handleChange} placeholder="e.g. Sci-Fi, Adventure" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Language</label>
                    <input type="text" name="language" className="form-control custom-input py-3 shadow-none" 
                      value={movie.language} onChange={handleChange} />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Runtime (Minutes)</label>
                    <input type="number" name="duration" className="form-control custom-input py-3 shadow-none" 
                      value={movie.duration} onChange={handleChange} />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Official Release Date</label>
                    <input type="date" name="releaseDate" className="form-control custom-input py-3 shadow-none color-scheme-dark" 
                      value={movie.releaseDate} onChange={handleChange} />
                  </div>

                  <div className="col-12">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">High-Res Poster URL</label>
                    <input type="text" name="posterUrl" className="form-control custom-input py-3 shadow-none" 
                      value={movie.posterUrl} onChange={handleChange} required />
                  </div>

                  <div className="col-12">
                    <label className="form-label x-small text-uppercase fw-bold text-secondary tracking-widest">Synopsis / Description</label>
                    <textarea name="description" rows="5" className="form-control custom-input shadow-none" 
                      value={movie.description} onChange={handleChange}></textarea>
                  </div>

                  <div className="col-12 mt-5">
                    <button type="submit" className="btn btn-danger w-100 py-3 fw-black tracking-widest shadow-lg btn-sync" disabled={updating}>
                      {updating ? (
                        <span className="spinner-border spinner-border-sm me-2"></span>
                      ) : (
                        <>SYNC UPDATES <i className="bi bi-cloud-arrow-up-fill ms-2"></i></>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Preview: Live Poster Display */}
            <div className="col-lg-5 col-xl-4">
              <div className="sticky-lg-top" style={{ top: "2rem", zIndex: 10 }}>
                <p className="x-small text-uppercase fw-bold text-secondary text-center tracking-widest mb-3 opacity-50">Live Content Preview</p>
                <div className="card bg-dark border-0 rounded-4 overflow-hidden shadow-2xl preview-card">
                  <div className="poster-container position-relative">
                    <img src={movie.posterUrl} 
                      alt="Movie Poster Preview" 
                      className="w-100 preview-img" 
                      onError={(e) => e.target.src = 'https://via.placeholder.com/500x750?text=Invalid+Image+URL'} 
                    />
                    <div className="poster-overlay d-flex flex-column justify-content-end p-4">
                        <h4 className="mb-0 text-white fw-black truncate-1">{movie.title || "Untitled Cinematic"}</h4>
                        <span className="text-danger fw-bold x-small text-uppercase tracking-wider">{movie.genre || "Genre Not Assigned"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 p-3 rounded-3 bg-danger bg-opacity-10 border border-danger border-opacity-10">
                    <div className="d-flex align-items-start gap-3">
                        <i className="bi bi-shield-check text-danger fs-4 mt-n1"></i>
                        <div>
                            <p className="text-white small fw-bold mb-1">Global Data Integrity</p>
                            <p className="text-secondary mb-0" style={{ fontSize: '11px', lineHeight: '1.4' }}>
                                Modifying these attributes will synchronize changes across all active theater schedules and public user portals instantly.
                            </p>
                        </div>
                    </div>
                </div>
              </div>
            </div>

          </div>
        </form>
      </div>

      <style>{`
        .universal-edit-container { 
          background-color: #050505; 
          min-height: 100vh; 
          color: #e0e0e0; 
        }

        .fw-black { font-weight: 900; }
        .tracking-tighter { letter-spacing: -2px; }
        .tracking-widest { letter-spacing: 2.5px; }
        .x-small { font-size: 11px; }
        .truncate-1 { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .custom-input {
          background-color: rgba(255, 255, 255, 0.02) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          color: white !important;
          transition: all 0.3s ease;
        }

        .custom-input:focus {
          border-color: #dc3545 !important;
          background-color: rgba(220, 53, 69, 0.05) !important;
          box-shadow: 0 0 20px rgba(220, 53, 69, 0.15) !important;
        }

        .preview-card {
            background: #000;
            transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .preview-img {
            height: 550px;
            object-fit: cover;
            opacity: 0.85;
        }

        .poster-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 50%);
        }

        .btn-sync {
            transition: all 0.3s ease;
            border: none;
        }

        .btn-sync:hover:not(:disabled) {
            transform: translateY(-3px);
            box-shadow: 0 10px 30px rgba(220, 53, 69, 0.4) !important;
        }

        .hover-red:hover { color: #dc3545 !important; }

        .color-scheme-dark::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.5; }

        @media (max-width: 991px) {
            .preview-img { height: 400px; }
            .display-5 { font-size: 2.2rem; }
        }

        @media (min-width: 1800px) {
            .preview-img { height: 700px; }
        }
      `}</style>
    </div>
  );
};

export default EditMovie;