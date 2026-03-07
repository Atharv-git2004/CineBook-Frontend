import React, { useState, useEffect } from "react";
import API from "../../api";
import TheaterSidebar from "../../components/TheaterSidebar";

const TheaterBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const { data } = await API.get("/bookings/theater-bookings");
        setBookings(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch error:", err);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => {
    const customerName = b.user?.name?.toLowerCase() || "";
    const movieTitle = (b.movie?.title || b.show?.movie?.title || "").toLowerCase();
    const txnId = b.transactionId?.toLowerCase() || "";
    
    return customerName.includes(searchTerm.toLowerCase()) ||
           movieTitle.includes(searchTerm.toLowerCase()) ||
           txnId.includes(searchTerm.toLowerCase());
  });

  const totalRevenue = filteredBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalTickets = filteredBookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0);

  const exportToCSV = () => {
    const headers = "Date,Customer,Movie,Seats,Amount,Status\n";
    const dataRows = filteredBookings.map(b => 
      `${new Date(b.createdAt).toLocaleDateString()},${b.user?.name || 'N/A'},${b.movie?.title || b.show?.movie?.title || 'N/A'},"${b.seats?.join("-")}",${b.totalAmount},${b.paymentStatus}`
    ).join("\n");
    
    const blob = new Blob([headers + dataRows], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Theater_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) return (
    <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="text-center">
        <div className="spinner-border text-danger mb-3" style={{ width: '3.5rem', height: '3.5rem' }}></div>
        <p className="text-secondary small fw-bold tracking-widest animate-pulse">SYNCING TRANSACTIONS...</p>
      </div>
    </div>
  );

  return (
    <div className="universal-ledger-wrapper">
      <TheaterSidebar />

      <main className="main-ledger-content">
        <div className="container-fluid py-4 py-lg-5 px-3 px-xl-5">
          
          {/* Header & Search Stack */}
          <div className="d-flex flex-column flex-xxl-row justify-content-between align-items-xxl-end gap-4 mb-5 mt-lg-2">
            <div className="header-text">
              <h2 className="fw-black text-white mb-1 tracking-tighter display-5 text-uppercase">
                Booking <span className="text-danger">Ledger</span>
              </h2>
              <div className="d-flex align-items-center gap-2">
                <span className="h-px bg-danger d-inline-block" style={{ width: '30px', height: '2px' }}></span>
                <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75 mb-0">
                  Real-time Revenue & Audience Flow
                </p>
              </div>
            </div>
            
            <div className="d-flex flex-column flex-md-row gap-3 action-bar-fluid">
              <div className="position-relative flex-grow-1">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-danger opacity-50"></i>
                <input 
                  type="text" 
                  placeholder="Search by ID, Movie, or Name..." 
                  className="form-control ledger-search ps-5 py-3"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="d-flex gap-2">
                <button onClick={exportToCSV} className="btn-ledger-action export shadow-sm">
                  <i className="bi bi-file-earmark-arrow-down-fill me-2"></i> EXPORT CSV
                </button>
                <button onClick={() => window.location.reload()} className="btn-ledger-action refresh">
                  <i className="bi bi-arrow-clockwise fs-5"></i>
                </button>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="row g-3 g-xl-4 mb-5">
            {[
              { label: "Revenue Forecast", value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: "bi-currency-rupee", color: "text-success", bg: "rgba(25, 135, 84, 0.1)" },
              { label: "Total Admissions", value: `${totalTickets} Admits`, icon: "bi-people-fill", color: "text-info", bg: "rgba(13, 202, 240, 0.1)" },
              { label: "Order Volume", value: filteredBookings.length, icon: "bi-cart-check-fill", color: "text-danger", bg: "rgba(220, 53, 69, 0.1)" }
            ].map((stat, i) => (
              <div key={i} className="col-12 col-md-4">
                <div className="stat-card p-4 rounded-4 h-100">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="stat-mini-label">{stat.label}</small>
                      <h3 className="fw-black text-white mt-1 mb-0">{stat.value}</h3>
                    </div>
                    <div className="stat-icon-wrapper" style={{ backgroundColor: stat.bg }}>
                      <i className={`bi ${stat.icon} ${stat.color} fs-4`}></i>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Table Container */}
          <div className="ledger-card-table rounded-4 shadow-2xl overflow-hidden">
            <div className="table-responsive custom-ledger-scrollbar">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead className="ledger-thead">
                  <tr className="x-small text-uppercase tracking-widest fw-bold text-secondary">
                    <th className="px-4 py-4">Customer Identity</th>
                    <th>Movie & Schedule</th>
                    <th className="text-center">Seat Matrix</th>
                    <th>Gross Total</th>
                    <th className="px-4">Audit Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length > 0 ? (
                    filteredBookings.map((b) => (
                      <tr key={b._id} className="border-bottom border-white border-opacity-5">
                        <td className="px-4 py-4">
                          <div className="d-flex align-items-center">
                            <div className="ledger-avatar me-3">
                              {b.user?.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className="text-truncate" style={{ maxWidth: '180px' }}>
                              <div className="fw-bold text-white small text-truncate">{b.user?.name || "Guest User"}</div>
                              <div className="text-muted extra-small font-monospace opacity-50">
                                TXN: {b.transactionId || b._id.slice(-8).toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="fw-bold text-info small">{b.movie?.title || b.show?.movie?.title || "Unknown Feature"}</div>
                          <div className="text-muted extra-small">
                            <i className="bi bi-calendar3 me-1"></i> {b.show?.date ? new Date(b.show.date).toLocaleDateString() : 'TBA'} • {b.show?.time || "---"}
                          </div>
                        </td>
                        <td className="text-center">
                          <div className="seat-pill-container">
                            {b.seats?.map((seat, idx) => (
                              <span key={idx} className="seat-chip">{seat}</span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="fw-black text-white small">₹{b.totalAmount}</div>
                          <div className="extra-small text-danger fw-bold text-uppercase opacity-75">{b.paymentMethod || 'UPI'}</div>
                        </td>
                        <td className="px-4">
                          <span className={`ledger-status-pill ${b.paymentStatus === 'Completed' || b.paymentStatus === 'Success' ? 'success' : 'pending'}`}>
                            <i className={`bi ${b.paymentStatus === 'Completed' || b.paymentStatus === 'Success' ? 'bi-check-circle-fill' : 'bi-hourglass-split'} me-1`}></i>
                            {(b.paymentStatus || 'Completed').toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-5">
                        <i className="bi bi-search fs-1 text-secondary opacity-10 d-block mb-3"></i>
                        <h6 className="text-secondary tracking-widest text-uppercase fw-bold">No Records Found</h6>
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
        .universal-ledger-wrapper { display: flex; background-color: #050505; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .main-ledger-content { flex-grow: 1; width: 100%; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }

        @media (min-width: 992px) { .main-ledger-content { margin-left: 260px; } }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .extra-small { font-size: 9px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -2px; }

        .ledger-search { background: #0f1218; border: 1px solid #1e293b; color: white; border-radius: 12px; shadow: none; }
        .ledger-search:focus { background: #161b22; border-color: #dc3545; color: white; box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.1); }
        
        .action-bar-fluid { width: 100%; max-width: 700px; }

        .btn-ledger-action { padding: 12px 24px; border-radius: 12px; font-weight: 800; border: none; transition: 0.3s; font-size: 11px; letter-spacing: 1px; }
        .btn-ledger-action.export { background: #198754; color: #fff; }
        .btn-ledger-action.refresh { background: #212529; color: #fff; width: 50px; padding: 12px 0; }
        .btn-ledger-action:hover { transform: translateY(-2px); opacity: 0.9; }

        .stat-card { background: #0f1218; border: 1px solid rgba(255,255,255,0.05); transition: 0.3s; }
        .stat-card:hover { border-color: rgba(220, 53, 69, 0.3); transform: translateY(-3px); }
        .stat-mini-label { font-size: 9px; font-weight: 800; text-transform: uppercase; color: #475569; letter-spacing: 1.5px; }
        .stat-icon-wrapper { width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border-radius: 14px; }

        .ledger-card-table { background: #0a0a0a; border: 1px solid #161b22; }
        .ledger-thead { background: #0f1218; }
        
        .ledger-avatar { width: 38px; height: 38px; background: rgba(220, 53, 69, 0.15); color: #dc3545; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 900; border: 1px solid rgba(220, 53, 69, 0.1); }
        
        .seat-pill-container { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; max-width: 150px; margin: 0 auto; }
        .seat-chip { font-size: 8px; padding: 2px 8px; background: #161b22; border: 1px solid #1e293b; border-radius: 4px; color: #94a3b8; font-weight: 700; }

        .ledger-status-pill { font-size: 9px; font-weight: 900; padding: 6px 12px; border-radius: 50px; display: inline-flex; align-items: center; }
        .ledger-status-pill.success { background: rgba(25, 135, 84, 0.1); color: #198754; border: 1px solid rgba(25, 135, 84, 0.2); }
        .ledger-status-pill.pending { background: rgba(255, 193, 7, 0.1); color: #ffc107; border: 1px solid rgba(255, 193, 7, 0.2); }

        .custom-ledger-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
        .custom-ledger-scrollbar::-webkit-scrollbar-thumb { background: #212529; border-radius: 10px; }
        
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .animate-pulse { animation: pulse 2s infinite; }

        @media (max-width: 991px) {
          .display-5 { font-size: 2.2rem; }
          .stat-card { padding: 1.5rem !important; }
          .action-bar-fluid { max-width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default TheaterBookings;