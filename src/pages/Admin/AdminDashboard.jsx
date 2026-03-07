import { useState, useEffect } from 'react';
import API from '../../api';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';

const AdminDashboard = () => {
  const [pendingTheaters, setPendingTheaters] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [theaterRes, movieRes] = await Promise.all([
        API.get('/theaters?all=true'), 
        API.get('/movies')
      ]);
      
      const theaterData = Array.isArray(theaterRes.data) ? theaterRes.data : [];
      const movieData = Array.isArray(movieRes.data) ? movieRes.data : [];

      setPendingTheaters(theaterData.filter(t => !t.isApproved));
      setMovies(movieData);
      setLoading(false);
    } catch (error) {
      console.error("Dashboard Sync Error:", error);
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Authorize this theater for the platform?")) return;
    try {
      await API.put(`/theaters/${id}/approve`, { isApproved: true });
      alert("Theater successfully verified and approved! ✅");
      fetchDashboardData(); 
    } catch (error) {
      alert("Validation failed. Check network logs.");
    }
  };

  if (loading) return (
    <div className="vh-100 bg-black d-flex flex-column align-items-center justify-content-center text-white">
      <div className="spinner-border text-danger mb-3" style={{ width: '3rem', height: '3rem' }}></div>
      <p className="fw-black tracking-widest x-small">SYNCHRONIZING CORE DATA...</p>
    </div>
  );

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 overflow-x-hidden">
      <AdminSidebar />

      {/* Main Content Area with Fixed Sidebar Offset */}
      <main className="flex-grow-1 p-3 p-md-4 p-xl-5 main-content-shift">
        <header className="mb-5 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4 mt-4 mt-md-0">
          <div>
            <h1 className="fw-black text-white text-uppercase tracking-tighter mb-0 display-5">System <span className="text-danger">Overview</span></h1>
            <p className="text-secondary x-small fw-bold tracking-widest mb-0">ADMINISTRATIVE HUB • {new Date().toLocaleDateString()}</p>
          </div>
          <div className="d-flex align-items-center bg-dark-soft px-3 py-2 rounded-pill border border-white border-opacity-5 align-self-start">
            <span className="status-dot pulse me-2"></span>
            <span className="text-secondary x-small fw-black">LIVE INFRASTRUCTURE</span>
          </div>
        </header>

        {/* Analytics Grid */}
        <div className="row g-3 g-xl-4 mb-5">
          <div className="col-12 col-md-6 col-xl-4">
            <div className="metric-card bg-danger-gradient shadow-lg">
              <div className="p-4 h-100 d-flex flex-column justify-content-between">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="icon-box"><i className="bi bi-collection-play-fill"></i></div>
                  <span className="badge-pill">ACTIVE</span>
                </div>
                <div>
                  <h6 className="metric-label">Film Catalog</h6>
                  <h2 className="metric-value">{movies.length}</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-4">
            <div className="metric-card bg-warning-gradient shadow-lg">
              <div className="p-4 h-100 d-flex flex-column justify-content-between">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="icon-box text-dark"><i className="bi bi-shield-exclamation"></i></div>
                  <span className="badge-pill text-dark border-dark">URGENT</span>
                </div>
                <div>
                  <h6 className="metric-label text-dark">Pending Verifications</h6>
                  <h2 className="metric-value text-dark">{pendingTheaters.length}</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="metric-card bg-dark-soft border-dashed h-100" onClick={() => navigate('/admin/add-movie')}>
              <div className="p-4 d-flex flex-column align-items-center justify-content-center text-center h-100">
                <div className="add-icon mb-3"><i className="bi bi-plus-lg"></i></div>
                {/* Updated Text Below */}
                <h6 className="text-white x-small fw-black mb-1">NEW RELEASE</h6>
                <p className="text-secondary x-small mb-0">Expand movie database</p>
              </div>
            </div>
          </div>
        </div>

        {/* Approval Queue Table */}
        <div className="table-container bg-dark-soft rounded-4 border border-white border-opacity-5 overflow-hidden shadow-2xl">
          <div className="p-4 border-bottom border-white border-opacity-5 d-flex justify-content-between align-items-center bg-white bg-opacity-5">
            <h6 className="text-white fw-black mb-0 tracking-widest x-small">APPROVAL QUEUE</h6>
            <span className="badge bg-danger x-small rounded-pill">{pendingTheaters.length} REQUESTS</span>
          </div>
          
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr className="border-bottom border-white border-opacity-5">
                  <th className="p-4 text-secondary x-small fw-black">ENTITY DETAILS</th>
                  <th className="p-4 text-secondary x-small fw-black d-none d-md-table-cell">GEOGRAPHIC DATA</th>
                  <th className="p-4 text-center text-secondary x-small fw-black">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {pendingTheaters.length > 0 ? (
                  pendingTheaters.map((t) => (
                    <tr key={t._id} className="border-bottom border-white border-opacity-5">
                      <td className="p-4">
                        <div className="text-white fw-bold">{t.name}</div>
                        <div className="x-small text-danger fw-bold d-md-none mt-1">{t.location}</div>
                        <div className="x-small text-secondary mt-1">{t.city?.toUpperCase()}</div>
                      </td>
                      <td className="p-4 d-none d-md-table-cell">
                        <div className="text-secondary x-small fw-bold">
                          <i className="bi bi-geo-alt-fill text-danger me-2"></i>{t.location}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => handleApprove(t._id)} 
                          className="btn btn-danger btn-sm rounded-pill px-4 x-small fw-black tracking-widest shadow-sm active-scale"
                        >
                          VALIDATE
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="p-5 text-center">
                      <i className="bi bi-check-circle-fill text-success fs-1 opacity-25 mb-3 d-block"></i>
                      <p className="text-secondary x-small fw-black tracking-widest italic">All theater requests are up to date.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <style>{`
        .bg-dark-soft { background: #111; }
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -1.5px; }

        /* FIXED Content shift for Sidebar - This fixes the cutoff issue */
        @media (min-width: 992px) {
          .main-content-shift {
            margin-left: 260px; 
            width: calc(100% - 260px);
          }
        }

        .metric-card { border-radius: 20px; border: none; min-height: 180px; transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: default; }
        .metric-card:hover { transform: translateY(-8px); }
        .bg-danger-gradient { background: linear-gradient(135deg, #dc3545, #721c24); }
        .bg-warning-gradient { background: linear-gradient(135deg, #ffc107, #b58900); }
        .border-dashed { border: 2px dashed rgba(255,255,255,0.1) !important; cursor: pointer !important; }
        
        .icon-box { font-size: 2rem; opacity: 0.9; }
        .add-icon { width: 50px; height: 50px; border-radius: 50%; background: #dc3545; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; color: white; }

        .metric-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8; }
        .metric-value { font-weight: 900; font-size: 2.5rem; letter-spacing: -1px; }

        .badge-pill { font-size: 9px; font-weight: 900; padding: 4px 12px; border: 1px solid rgba(255,255,255,0.3); border-radius: 50px; }

        .status-dot { height: 8px; width: 8px; background-color: #28a745; border-radius: 50%; display: inline-block; }
        .pulse { animation: pulse-indicator 2s infinite; }
        @keyframes pulse-indicator { 
          0% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0.7); } 
          70% { box-shadow: 0 0 0 10px rgba(40, 167, 69, 0); } 
          100% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0); } 
        }

        .active-scale:active { transform: scale(0.95); }
      `}</style>
    </div>
  );
};

export default AdminDashboard;