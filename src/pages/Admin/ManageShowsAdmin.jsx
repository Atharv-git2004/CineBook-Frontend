import { useState, useEffect } from 'react';
import API from '../../api';
import AdminSidebar from '../../components/AdminSidebar';

const ManageShowsAdmin = () => {
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newShow, setNewShow] = useState({
    movie: '',
    theater: '',
    date: '',
    time: '',
    ticketPrice: '',
    totalSeats: 100,
    screenName: 'Screen 1'
  });

  useEffect(() => {
    fetchGlobalData();
  }, []);

  const fetchGlobalData = async () => {
    try {
      setLoading(true);
      const [movieRes, theaterRes, showRes] = await Promise.all([
        API.get('/movies'),
        API.get('/theaters/all'), 
        API.get('/shows')
      ]);

      setMovies(movieRes.data || []);
      
      const theaterData = theaterRes.data;
      const theaterList = Array.isArray(theaterData) ? theaterData : (theaterData.theaters || []);
      setTheaters(theaterList.filter(t => t.isApproved));
      
      setShows(showRes.data || []);
    } catch (error) {
      console.error("Global data fetch failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAddShow = async (e) => {
    e.preventDefault();
    
    if(!newShow.movie || !newShow.theater) {
        return alert("Please select both Movie and Theater");
    }

    try {
      const payload = {
        ...newShow,
        ticketPrice: Number(newShow.ticketPrice),
        totalSeats: Number(newShow.totalSeats)
      };

      await API.post('/shows', payload);
      alert("Show added successfully! 🚀");
      
      setNewShow({
        movie: '',
        theater: '',
        date: '',
        time: '',
        ticketPrice: '',
        totalSeats: 100,
        screenName: 'Screen 1'
      });
      
      fetchGlobalData(); 
    } catch (error) {
      console.error("Add Show Error:", error.response?.data);
      alert("Error: " + (error.response?.data?.message || "Could not add show"));
    }
  };

  const handleDeleteShow = async (id) => {
    if (!window.confirm("Are you sure you want to delete this show?")) return;
    try {
      await API.delete(`/shows/${id}`);
      setShows(shows.filter(s => s._id !== id));
      alert("Show deleted successfully");
    } catch (error) {
      alert("Delete failed");
    }
  };

  if (loading) return (
    <div className="vh-100 d-flex justify-content-center align-items-center bg-black text-white">
      <div className="spinner-border text-danger me-3" role="status"></div>
      <span className="fw-black text-uppercase tracking-tighter">Synchronizing Schedule...</span>
    </div>
  );

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 overflow-x-hidden">
      <AdminSidebar />
      
      {/* Fluid Main Content Area */}
      <main className="flex-grow-1 p-2 p-sm-3 p-md-4 p-xl-5 main-content-shift">
        <div className="container-fluid px-0 px-md-2">
          <header className="mb-4 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
            <div>
              <h2 className="fw-black text-white text-uppercase display-6 mb-1">Show <span className="text-danger">Administration</span></h2>
              <p className="text-secondary small fw-bold tracking-widest mb-0 opacity-75">SUPER ADMIN OVERRIDE PANEL</p>
            </div>
            <div className="bg-dark px-3 py-2 rounded-pill border border-white border-opacity-10 d-none d-md-block">
              <span className="text-secondary x-small fw-black text-uppercase">Live Shows: </span>
              <span className="text-white fw-bold ms-1">{shows.length}</span>
            </div>
          </header>

          {/* --- ADD SHOW FORM (Responsive Grid) --- */}
          <section className="card bg-dark border-0 rounded-4 p-3 p-md-4 mb-5 shadow-2xl border-start border-danger border-5">
            <h5 className="text-white mb-4 fw-black text-uppercase tracking-tighter d-flex align-items-center">
              <i className="bi bi-plus-circle-fill text-danger me-2"></i>Provision New Show
            </h5>
            <form onSubmit={handleAdminAddShow}>
              <div className="row g-3 g-xl-4">
                <div className="col-12 col-md-6 col-xl-4">
                  <label className="field-label">Select Movie</label>
                  <select 
                    className="admin-input" 
                    value={newShow.movie}
                    onChange={(e) => setNewShow({...newShow, movie: e.target.value})} 
                    required
                  >
                    <option value="">Choose Movie...</option>
                    {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                  </select>
                </div>
                
                <div className="col-12 col-md-6 col-xl-4">
                  <label className="field-label">Target Theater</label>
                  <select 
                    className="admin-input"
                    value={newShow.theater}
                    onChange={(e) => setNewShow({...newShow, theater: e.target.value})} 
                    required
                  >
                    <option value="">Choose Theater...</option>
                    {theaters.map(t => <option key={t._id} value={t._id}>{t.name} ({t.city})</option>)}
                  </select>
                </div>

                <div className="col-6 col-md-3 col-xl-2">
                  <label className="field-label">Ticket Price (₹)</label>
                  <input 
                    type="number" 
                    className="admin-input text-success fw-bold" 
                    placeholder="0"
                    value={newShow.ticketPrice}
                    onChange={(e) => setNewShow({...newShow, ticketPrice: e.target.value})} 
                    required 
                  />
                </div>

                <div className="col-6 col-md-3 col-xl-2">
                  <label className="field-label">Seat Capacity</label>
                  <input 
                    type="number" 
                    className="admin-input" 
                    value={newShow.totalSeats}
                    onChange={(e) => setNewShow({...newShow, totalSeats: e.target.value})} 
                    required 
                  />
                </div>

                <div className="col-12 col-md-4">
                  <label className="field-label">Show Date</label>
                  <input 
                    type="date" 
                    className="admin-input"
                    value={newShow.date}
                    onChange={(e) => setNewShow({...newShow, date: e.target.value})} 
                    required 
                  />
                </div>

                <div className="col-12 col-md-4">
                  <label className="field-label">Show Time</label>
                  <input 
                    type="time" 
                    className="admin-input"
                    value={newShow.time}
                    onChange={(e) => setNewShow({...newShow, time: e.target.value})} 
                    required 
                  />
                </div>

                <div className="col-12 col-md-4 d-flex align-items-end">
                  <button type="submit" className="btn btn-danger w-100 fw-black py-3 rounded-3 active-scale transition-all">
                    PUBLISH SCHEDULE
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* --- SHOWS TABLE (Fluid Layout) --- */}
          <section className="card bg-dark border-0 rounded-4 overflow-hidden shadow-2xl">
            <div className="table-responsive custom-scrollbar">
              <table className="table table-dark table-hover mb-0 align-middle">
                <thead>
                  <tr className="bg-black text-secondary x-small text-uppercase tracking-widest border-bottom border-white border-opacity-10">
                    <th className="p-4 ps-4">Production Title</th>
                    <th className="p-4">Venue & City</th>
                    <th className="p-4">Scheduling</th>
                    <th className="p-4 d-none d-sm-table-cell">Price</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shows.length > 0 ? shows.map((s) => (
                    <tr key={s._id} className="border-bottom border-white border-opacity-5 transition-all">
                      <td className="p-4 ps-4">
                        <div className="fw-black text-white">{s.movie?.title || <span className="text-muted">N/A</span>}</div>
                        <div className="x-small text-secondary text-uppercase d-sm-none">₹{s.ticketPrice}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-info fw-black x-small text-uppercase">{s.theater?.name}</div>
                        <div className="text-secondary small">{s.theater?.city}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-white fw-bold">{s.time}</div>
                        <div className="text-secondary x-small opacity-75">{s.date ? new Date(s.date).toLocaleDateString() : 'N/A'}</div>
                      </td>
                      <td className="p-4 d-none d-sm-table-cell fw-black text-success">₹{s.ticketPrice}</td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => handleDeleteShow(s._id)} 
                          className="btn btn-outline-danger btn-sm rounded-circle active-scale transition-all p-2"
                        >
                          <i className="bi bi-trash3-fill"></i>
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="5" className="p-5 text-center text-secondary fw-bold">No active shows found in database.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -1px; }
        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7); }

        /* Sidebar Responsive Layout */
        @media (min-width: 992px) {
          .main-content-shift {
            margin-left: 260px;
            width: calc(100% - 260px);
          }
        }

        .field-label { font-size: 10px; font-weight: 800; color: #6c757d; text-transform: uppercase; margin-bottom: 6px; display: block; }
        
        .admin-input { 
          background: #0a0a0a; border: 1px solid #333; color: white; 
          width: 100%; padding: 14px; border-radius: 12px; font-size: 14px; transition: 0.3s;
        }
        .admin-input:focus { outline: none; border-color: #dc3545; box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.1); }
        
        .transition-all { transition: all 0.2s ease-in-out; }
        .active-scale:active { transform: scale(0.95); }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

export default ManageShowsAdmin;