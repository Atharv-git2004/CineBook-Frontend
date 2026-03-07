import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import AdminSidebar from '../../components/AdminSidebar';

const AddMovie = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [movie, setMovie] = useState({
    title: '',
    description: '',
    genre: '',
    language: '',
    duration: '',
    posterUrl: '',
    bannerUrl: '',
    trailerUrl: '',
    releaseDate: '',
    isUpcoming: false,
    isFeatured: false
  });

  const [cast, setCast] = useState([{ name: '', role: '', image: '' }]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setMovie({
      ...movie,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleCastChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCast = [...cast];
    updatedCast[index][name] = value;
    setCast(updatedCast);
  };

  const addCastMember = () => {
    setCast([...cast, { name: '', role: '', image: '' }]);
  };

  const removeCastMember = (index) => {
    if (cast.length === 1) return;
    setCast(cast.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Authentication failed: Admin login required.");
        setLoading(false);
        return;
      }

      const formattedData = {
        ...movie,
        duration: Number(movie.duration) || 0,
        genre: movie.genre ? movie.genre.split(",").map(g => g.trim()).filter(g => g !== "") : [],
        cast: cast.filter(person => person.name.trim() !== ""),
        releaseDate: movie.releaseDate || new Date().toISOString().split('T')[0]
      };

      const response = await API.post("/movies", formattedData);

      if (response.status === 201 || response.data._id) {
        alert("Success: Movie has been published.");
        navigate("/admin/dashboard");
      }

    } catch (error) {
      console.error("Submission Error:", error.response?.data || error.message);
      const errorMsg = error.response?.data?.message || "Failed to add movie.";
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 text-white overflow-x-hidden">
      <AdminSidebar />
      
      <main className="flex-grow-1 p-2 p-sm-3 p-md-4 p-xl-5 main-content-shift">
        <div className="container-fluid py-2 px-0">
          <div className="row justify-content-center g-0">
            <div className="col-12 col-xxl-11">
              <div className="card bg-dark border-0 shadow-2xl rounded-4 rounded-md-5 overflow-hidden">
                <div className="row g-0">
                  
                  {/* PREVIEW PANEL - Responsive height and sticky on desktop */}
                  <div className="col-lg-4 col-xl-3 bg-black d-flex flex-column border-end border-white border-opacity-10 order-2 order-lg-1">
                    <div className="sticky-lg-top preview-wrapper">
                      <div className="position-relative preview-container h-100">
                        {movie.posterUrl ? (
                          <img src={movie.posterUrl} alt="Poster" className="w-100 h-100 object-fit-cover opacity-75 animate-fade shadow-lg" />
                        ) : (
                          <div className="preview-placeholder d-flex flex-column align-items-center justify-content-center opacity-25 py-5">
                            <i className="bi bi-camera-reels display-1 mb-2"></i>
                            <p className="fw-black x-small text-uppercase tracking-widest">Poster Preview</p>
                          </div>
                        )}
                        <div className="position-absolute bottom-0 start-0 w-100 p-4 bg-gradient-dark pt-5">
                          <h4 className="fw-black text-truncate mb-1 text-uppercase">{movie.title || "Cinema Title"}</h4>
                          <div className="d-flex gap-2 flex-wrap">
                            <span className="badge bg-danger rounded-pill x-small px-3">{movie.language || "LANGUAGE"}</span>
                            <span className="badge bg-white text-black rounded-pill x-small px-3">{movie.duration ? `${movie.duration}m` : "DURATION"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FORM PANEL - Core content */}
                  <div className="col-lg-8 col-xl-9 p-3 p-sm-4 p-md-5 order-1 order-lg-2">
                    <header className="mb-5 d-flex justify-content-between align-items-start align-items-sm-center flex-column flex-sm-row gap-3">
                      <div>
                        <h2 className="fw-black mb-0 text-uppercase tracking-tighter display-5">Ingest <span className="text-danger">Production</span></h2>
                        <p className="text-secondary small fw-bold tracking-tight">Configure production metadata and global visual assets.</p>
                      </div>
                      <div className="d-flex gap-3 bg-black bg-opacity-50 p-3 rounded-4 border border-white border-opacity-5 shadow-sm">
                        <div className="form-check form-switch custom-switch">
                          <input className="form-check-input" type="checkbox" name="isFeatured" checked={movie.isFeatured} onChange={handleChange} id="featuredCheck" />
                          <label className="form-check-label x-small fw-black text-info" htmlFor="featuredCheck">FEATURED</label>
                        </div>
                        <div className="form-check form-switch custom-switch border-start border-white border-opacity-10 ps-4">
                          <input className="form-check-input" type="checkbox" name="isUpcoming" checked={movie.isUpcoming} onChange={handleChange} id="upcomingCheck" />
                          <label className="form-check-label x-small fw-black text-warning" htmlFor="upcomingCheck">UPCOMING</label>
                        </div>
                      </div>
                    </header>

                    <form onSubmit={handleSubmit} className="needs-validation">
                      <div className="row g-3 g-md-4">
                        <div className="col-12">
                          <label className="field-label">Production Title</label>
                          <input type="text" name="title" className="admin-input" placeholder="Official Movie Name" value={movie.title} onChange={handleChange} required />
                        </div>
                        
                        <div className="col-md-6">
                          <label className="field-label">Genre (Comma Separated)</label>
                          <input type="text" name="genre" className="admin-input" placeholder="Action, Drama, Sci-Fi" value={movie.genre} onChange={handleChange} required />
                        </div>
                        
                        <div className="col-md-6">
                          <label className="field-label">Original Language</label>
                          <input type="text" name="language" className="admin-input" placeholder="e.g. Malayalam" value={movie.language} onChange={handleChange} required />
                        </div>

                        <div className="col-sm-6 col-md-4">
                          <label className="field-label">Runtime (Minutes)</label>
                          <input type="number" name="duration" className="admin-input" placeholder="120" value={movie.duration} onChange={handleChange} required />
                        </div>
                        
                        <div className="col-sm-6 col-md-8">
                          <label className="field-label">Premiere Date</label>
                          <input type="date" name="releaseDate" className="admin-input" value={movie.releaseDate} onChange={handleChange} required />
                        </div>

                        <div className="col-xl-6">
                          <label className="field-label">Poster URL (2:3 Aspect)</label>
                          <input type="text" name="posterUrl" className="admin-input" placeholder="https://image-server.com/poster.jpg" value={movie.posterUrl} onChange={handleChange} required />
                        </div>
                        
                        <div className="col-xl-6">
                          <label className="field-label">Backdrop/Banner URL (16:9 Aspect)</label>
                          <input type="text" name="bannerUrl" className="admin-input" placeholder="https://image-server.com/banner.jpg" value={movie.bannerUrl} onChange={handleChange} />
                        </div>

                        <div className="col-12">
                          <label className="field-label">Official Trailer URL (YouTube Embed)</label>
                          <div className="input-group">
                            <span className="input-group-text bg-black border-secondary text-secondary border-0"><i className="bi bi-youtube"></i></span>
                            <input type="text" name="trailerUrl" className="admin-input border-start-0 rounded-start-0" placeholder="https://youtube.com/embed/..." value={movie.trailerUrl} onChange={handleChange} />
                          </div>
                        </div>

                        <div className="col-12">
                          <label className="field-label">Narrative Synopsis</label>
                          <textarea name="description" className="admin-input" rows="4" placeholder="Brief overview of the plot..." value={movie.description} onChange={handleChange} required></textarea>
                        </div>

                        {/* CAST & CREW SECTION */}
                        <div className="col-12 mt-5">
                          <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom border-white border-opacity-10">
                            <h5 className="fw-black text-uppercase m-0 tracking-tighter">Cast & <span className="text-danger">Creative</span></h5>
                            <button type="button" onClick={addCastMember} className="btn btn-danger btn-sm rounded-3 px-3 fw-bold">
                              <i className="bi bi-plus-circle-fill me-2"></i>ADD MEMBER
                            </button>
                          </div>
                          
                          <div className="cast-scroll-area custom-scrollbar">
                            {cast.map((person, index) => (
                              <div key={index} className="cast-card row g-3 mb-3 mx-0">
                                <div className="col-12 col-md-4">
                                  <label className="x-small text-secondary fw-bold mb-1">NAME</label>
                                  <input type="text" name="name" className="admin-input input-sm" value={person.name} onChange={(e) => handleCastChange(index, e)} required />
                                </div>
                                <div className="col-6 col-md-3">
                                  <label className="x-small text-secondary fw-bold mb-1">CHARACTER/ROLE</label>
                                  <input type="text" name="role" className="admin-input input-sm" value={person.role} onChange={(e) => handleCastChange(index, e)} required />
                                </div>
                                <div className="col-6 col-md-4">
                                  <label className="x-small text-secondary fw-bold mb-1">AVATAR URL</label>
                                  <input type="text" name="image" className="admin-input input-sm" value={person.image} onChange={(e) => handleCastChange(index, e)} />
                                </div>
                                <div className="col-12 col-md-1 d-flex align-items-end justify-content-center pb-2">
                                  <button type="button" onClick={() => removeCastMember(index)} className="btn btn-outline-danger border-0 rounded-circle transition-all active-scale">
                                    <i className="bi bi-trash3-fill"></i>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* SUBMISSION ACTIONS */}
                        <div className="col-12 mt-5 d-flex flex-column flex-md-row gap-3">
                          <button type="submit" disabled={loading} className="btn btn-danger flex-grow-1 py-3 fw-black rounded-4 active-scale transition-all shadow-lg">
                            {loading ? (
                              <><span className="spinner-border spinner-border-sm me-2"></span>SYNCING DATABASE...</>
                            ) : "PUBLISH PRODUCTION"}
                          </button>
                          <button type="button" onClick={() => navigate(-1)} className="btn btn-outline-secondary px-5 py-3 rounded-4 fw-bold">DISCARD CHANGES</button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; letter-spacing: 1.2px; }
        .tracking-tighter { letter-spacing: -1px; }
        .field-label { font-size: 10px; font-weight: 800; color: #adb5bd; text-transform: uppercase; margin-bottom: 8px; display: block; }
        
        @media (min-width: 992px) {
          .main-content-shift { margin-left: 260px; width: calc(100% - 260px); }
          .preview-wrapper { height: 100vh; max-height: 900px; }
        }

        .admin-input { background: #0a0a0a; border: 1px solid #333; color: white; padding: 14px 18px; border-radius: 12px; width: 100%; font-size: 14px; transition: 0.3s ease; }
        .admin-input:focus { outline: none; border-color: #dc3545; box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.15); background: #000; }
        .input-sm { padding: 10px 14px; border-radius: 8px; font-size: 13px; }
        
        .bg-gradient-dark { background: linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 60%, transparent 100%); }
        .custom-switch .form-check-input { width: 3.2em; height: 1.6em; cursor: pointer; background-color: #333; border-color: #444; }
        .custom-switch .form-check-input:checked { background-color: #dc3545; border-color: #dc3545; }
        
        .cast-card { background: #111; padding: 1.25rem; border-radius: 1.25rem; border: 1px solid rgba(255,255,255,0.03); transition: 0.2s; }
        .cast-card:hover { border-color: rgba(220, 53, 69, 0.3); background: #050505; }

        .cast-scroll-area { max-height: 500px; overflow-y: auto; padding-right: 10px; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #111; }

        .preview-container { min-height: 400px; }
        .preview-placeholder { min-height: 400px; background: repeating-linear-gradient(45deg, #000, #000 10px, #050505 10px, #050505 20px); }
        
        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.9); }
        .active-scale:active { transform: scale(0.96); }
        .transition-all { transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
        
        .animate-fade { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 0.75; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default AddMovie;