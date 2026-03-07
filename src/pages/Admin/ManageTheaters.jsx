import { useState, useEffect, useCallback } from 'react';
import API from '../../api';
import AdminSidebar from '../../components/AdminSidebar';

/**
 * @desc    Admin panel to manage, approve, and delete theaters.
 * Optimized for high-density data display on ultra-wide screens.
 */
const ManageTheaters = () => {
  const [theaters, setTheaters] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Memoized fetch function to prevent unnecessary re-renders
  const fetchTheaters = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/theaters/all'); 
      
      // Safety: Ensure data is an array to prevent .filter/map crashes
      setTheaters(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Critical Error: Unable to fetch theaters", error);
      // Handle specific auth failures
      if (error.response?.status === 403 || error.response?.status === 401) {
        alert("Admin permission denied! Please log in as an administrator.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTheaters();
  }, [fetchTheaters]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this theater? This action cannot be undone! ⚠️")) {
      try {
        await API.delete(`/theaters/${id}`);
        setTheaters(prev => prev.filter(t => t._id !== id));
        alert("Theater removed successfully ✅");
      } catch (error) {
        alert("Failed to delete theater. Ensure you have proper permissions.");
      }
    }
  };

  const toggleApproval = async (id, currentStatus) => {
    try {
      // Logic: Send the inverse of the current status to the backend
      await API.put(`/theaters/approve/${id}`, { status: !currentStatus });
      alert(`Theater ${!currentStatus ? 'Approved ✅' : 'Disabled ⚠️'}`);
      fetchTheaters(); 
    } catch (error) {
      console.error("Status Update Failed:", error.response?.data);
      alert(error.response?.data?.message || "Status update failed");
    }
  };

  // Fluid filtering for responsive search
  const filteredTheaters = theaters.filter(t => 
    (t.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.city?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return (
    <div className="d-flex vh-100 align-items-center justify-content-center bg-black">
      <div className="spinner-border text-danger" style={{ width: '3rem', height: '3rem' }} role="status"></div>
    </div>
  );

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 overflow-x-hidden">
      <AdminSidebar />
      
      <main className="flex-grow-1 p-2 p-sm-3 p-md-4 p-xl-5 main-content-shift">
        <div className="container-fluid px-0 px-md-2">
          
          <header className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center mb-5 gap-4">
            <div>
              <h1 className="fw-black text-white mb-1 text-uppercase display-6">Manage <span className="text-danger">Theaters</span></h1>
              <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75">Verification & Maintenance Panel</p>
            </div>
            
            <div className="search-container">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"></i>
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Filter by name or city..."
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </header>

          

          <section className="card bg-dark bg-opacity-50 border-0 rounded-4 shadow-2xl overflow-hidden">
            <div className="table-responsive custom-scrollbar">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="bg-black text-secondary x-small text-uppercase tracking-widest border-bottom border-white border-opacity-10">
                    <th className="p-4">Theater Details</th>
                    <th className="p-4 d-none d-md-table-cell">Owner / Contact</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTheaters.length > 0 ? (
                    filteredTheaters.map((t) => (
                      <tr key={t._id} className="border-bottom border-white border-opacity-5 transition-all">
                        <td className="p-4">
                          <div className="fw-black text-info fs-5 mb-1">{t.name}</div>
                          <div className="text-white small d-flex align-items-center mb-1">
                            <i className="bi bi-geo-alt-fill text-danger me-2"></i>{t.city}
                          </div>
                          <div className="x-small text-secondary text-uppercase opacity-50">{t.location}</div>
                          
                          {/* Visible only on mobile/tablets to ensure data accessibility */}
                          <div className="d-md-none mt-2 pt-2 border-top border-white border-opacity-10 x-small text-secondary">
                             <i className="bi bi-person-circle me-1"></i> {t.owner?.name || "Unassigned"}
                          </div>
                        </td>
                        
                        <td className="p-4 d-none d-md-table-cell">
                          <div className="text-white fw-bold small">{t.owner?.name || "N/A"}</div>
                          <div className="x-small text-secondary opacity-75">{t.owner?.email || t.phone}</div>
                        </td>

                        <td className="p-4 text-center">
                          <span className={`status-badge ${t.isApproved ? 'status-active' : 'status-pending'}`}>
                            {t.isApproved ? 'ACTIVE' : 'PENDING'}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="d-flex flex-column flex-lg-row justify-content-center gap-2">
                            <button 
                              onClick={() => toggleApproval(t._id, t.isApproved)}
                              className={`btn btn-sm rounded-pill fw-black x-small text-uppercase px-3 py-2 transition-all active-scale ${
                                t.isApproved ? 'btn-outline-warning' : 'btn-success text-black'
                              }`}
                            >
                              <i className={`bi ${t.isApproved ? 'bi-slash-circle' : 'bi-check-circle-fill'} me-1`}></i>
                              {t.isApproved ? 'Disable' : 'Approve'}
                            </button>

                            <button 
                              onClick={() => handleDelete(t._id)}
                              className="btn btn-sm btn-outline-danger rounded-pill fw-black x-small text-uppercase px-3 py-2 transition-all active-scale"
                            >
                              <i className="bi bi-trash3-fill me-1"></i>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="p-5 text-center">
                        <div className="py-5 opacity-25">
                          <i className="bi bi-building-dash display-1"></i>
                          <h4 className="fw-black text-uppercase mt-3">No Results Found</h4>
                        </div>
                      </td>
                    </tr>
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
        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8); }

        /* Sidebar Responsive Shift for 1080p+ Monitors */
        @media (min-width: 992px) {
          .main-content-shift {
            margin-left: 260px;
            width: calc(100% - 260px);
          }
        }

        /* Responsive Search Bar */
        .search-input {
          background: #0a0a0a;
          border: 1px solid #222;
          color: white;
          border-radius: 50px;
          padding: 12px 20px 12px 50px;
          width: 100%;
          min-width: 300px;
          transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .search-input:focus {
          outline: none;
          border-color: #dc3545;
          box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.1);
        }
        @media (max-width: 576px) {
          .search-input { min-width: 100%; }
        }

        /* High-Visibility Badges */
        .status-badge {
          font-size: 9px;
          font-weight: 900;
          padding: 6px 12px;
          border-radius: 50px;
          display: inline-block;
          letter-spacing: 1px;
        }
        .status-active { background: rgba(25, 135, 84, 0.1); color: #198754; border: 1px solid rgba(25, 135, 84, 0.2); }
        .status-pending { background: rgba(255, 193, 7, 0.1); color: #ffc107; border: 1px solid rgba(255, 193, 7, 0.2); }

        .transition-all { transition: all 0.2s ease-in-out; }
        .active-scale:active { transform: scale(0.95); }

        /* Smooth Custom Scrollbar for Ultra-wide layouts */
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default ManageTheaters;