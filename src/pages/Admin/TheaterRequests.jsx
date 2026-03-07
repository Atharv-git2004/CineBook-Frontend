import React, { useState, useEffect } from "react";
import API from "../../api";
import AdminSidebar from "../../components/AdminSidebar";

const TheaterRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await API.get("/theaters/requests");
      setRequests(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to approve this theater? This will elevate the owner's permissions.")) return;
    
    try {
      const response = await API.put(`/theaters/approve/${id}`, { status: true });
      
      if (response.status === 200) {
        alert("Theater Approved successfully! ✅");
        setRequests((prev) => prev.filter((req) => req._id !== id));
      }
    } catch (error) {
      console.error("Approval error details:", error.response?.data);
      alert("Approval failed: " + (error.response?.data?.message || "Internal Server Error"));
    }
  };

  if (loading) {
    return (
      <div className="d-flex bg-black vh-100 align-items-center justify-content-center text-white">
        <div className="spinner-grow text-danger me-3" role="status"></div>
        <h3 className="fw-black tracking-tighter">SYNCHRONIZING REQUESTS...</h3>
      </div>
    );
  }

  return (
    <div className="admin-layout d-flex bg-black min-vh-100 overflow-x-hidden">
      <AdminSidebar />
      
      <main className="flex-grow-1 p-2 p-sm-3 p-md-4 p-xl-5 main-content-shift">
        <div className="container-fluid px-0 px-md-2">
          
          <header className="mb-5">
            <h1 className="fw-black text-white mb-1 text-uppercase display-6">
              📩 Theater <span className="text-danger">Requests</span>
            </h1>
            <p className="text-secondary small fw-bold tracking-widest opacity-75">
              INCOMING VERIFICATION & PERMISSION PIPELINE
            </p>
          </header>

          <div className="card bg-dark bg-opacity-50 border-0 rounded-4 shadow-2xl overflow-hidden">
            <div className="table-responsive custom-scrollbar">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="bg-black text-secondary x-small text-uppercase tracking-widest border-bottom border-white border-opacity-10">
                    <th className="p-4">Entity Identity</th>
                    <th className="p-4 d-none d-lg-table-cell">Geography</th>
                    <th className="p-4 d-none d-md-table-cell">Stakeholder Info</th>
                    <th className="p-4 text-center">Action Center</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length > 0 ? (
                    requests.map((req) => (
                      <tr key={req._id} className="border-bottom border-white border-opacity-5 transition-all">
                        <td className="p-4">
                          <div className="fw-black text-info fs-5 mb-1">{req.name}</div>
                          <div className="text-secondary x-small opacity-50">
                            ID: {req._id.slice(-12).toUpperCase()}
                          </div>
                          {/* Mobile-only geography and owner info */}
                          <div className="d-lg-none mt-2 pt-2 border-top border-white border-opacity-10">
                            <div className="text-white small mb-1">
                               <i className="bi bi-geo-alt-fill text-danger me-1"></i> {req.city}
                            </div>
                            <div className="d-md-none x-small text-secondary">
                               <i className="bi bi-person-fill me-1"></i> {req.owner?.name || "No Name"}
                            </div>
                          </div>
                        </td>
                        
                        <td className="p-4 d-none d-lg-table-cell">
                          <div className="text-white fw-bold d-flex align-items-center mb-1">
                            <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                            {req.city}
                          </div>
                          <div className="text-secondary x-small tracking-tight">{req.location}</div>
                        </td>

                        <td className="p-4 d-none d-md-table-cell">
                          <div className="text-light fw-bold small mb-1">{req.owner?.name || "Unknown Owner"}</div>
                          <div className="x-small text-secondary mb-1">{req.owner?.email || "No Email Address"}</div>
                          <div className="x-small text-info fw-bold">
                            <i className="bi bi-telephone-fill me-1"></i>{req.phone}
                          </div>
                        </td>

                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleApprove(req._id)}
                            className="btn btn-success btn-sm px-4 py-2 rounded-pill fw-black x-small text-uppercase transition-all active-scale shadow-sm"
                          >
                            <i className="bi bi-shield-check me-2"></i> Approve
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="p-5 text-center">
                        <div className="py-5 opacity-25">
                          <i className="bi bi-mailbox2 display-1 d-block mb-3"></i>
                          <h4 className="fw-black text-uppercase">Inbox Empty</h4>
                          <p className="x-small tracking-widest">NO PENDING VERIFICATION REQUESTS FOUND</p>
                        </div>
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
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        
        /* Layout Fluidity */
        @media (min-width: 992px) {
          .main-content-shift {
            margin-left: 260px;
            width: calc(100% - 260px);
          }
        }

        /* Scrollbar Styling */
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #000; }

        /* Component Transitions */
        .transition-all { transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
        .active-scale:active { transform: scale(0.95); }
        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7); }

        /* Table Optimization */
        .table-dark { --bs-table-bg: transparent; }
        .table-hover tbody tr:hover { background-color: rgba(255, 255, 255, 0.02) !important; }
      `}</style>
    </div>
  );
};

export default TheaterRequests;