import React, { useState, useEffect } from "react";
import API from "../../api"; 
import TheaterSidebar from "../../components/TheaterSidebar";

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await API.get("/bookings/theater-bookings"); 
        // Ensure we always set an array to avoid .map() errors
        setBookings(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  /**
   * Export Ledger Logic
   * Converts the current filtered bookings into a downloadable CSV file.
   */
  const handleExportLedger = () => {
    if (filteredBookings.length === 0) {
      alert("No transaction records available to export.");
      return;
    }

    const headers = ["Booking ID,Customer,Email,Movie,Date,Time,Seats,Amount,Status\n"];
    
    const csvRows = filteredBookings.map(b => {
      const customer = b.user?.name || "Guest";
      const email = b.user?.email || "N/A";
      const movie = b.show?.movie?.title || "Unknown";
      const date = b.show?.date ? new Date(b.show.date).toLocaleDateString('en-GB') : "N/A";
      const time = b.show?.time || "N/A";
      const seats = b.seats ? b.seats.join("|") : "";
      const amount = b.totalAmount || 0;
      const status = b.status || "Pending";

      return `${b._id},${customer},${email},${movie},${date},${time},${seats},${amount},${status}`;
    });

    const csvContent = headers.concat(csvRows).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Theater_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to cancel this booking? Refund policy may apply! ⚠️")) {
      try {
        await API.delete(`/bookings/${id}`);
        setBookings(bookings.filter((b) => b._id !== id));
      } catch (error) {
        alert("Failed to cancel booking. Check server logs.");
      }
    }
  };

  const filteredBookings = bookings.filter(b => 
    b.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.show?.movie?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b._id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Updated to ensure it sums the correct field displayed in your table
  const totalRevenue = filteredBookings.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);

  if (loading) return (
    <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: "#050505" }}>
      <div className="spinner-border text-danger" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  return (
    <div className="universal-admin-root">
      <TheaterSidebar />
      
      <main className="main-content-fluid">
        <div className="container-fluid p-3 p-lg-4">
          
          {/* Header & Stats Section */}
          <div className="row mb-5 g-4 align-items-center">
            <div className="col-xl-7 col-lg-6">
              <h2 className="fw-black text-white mb-1 tracking-tighter display-6 text-uppercase">
                Booking <span className="text-danger">Ledger</span>
              </h2>
              <p className="text-secondary small fw-bold text-uppercase tracking-widest opacity-75">
                Real-time reservation tracking
              </p>
            </div>
            <div className="col-xl-5 col-lg-6">
              <div className="revenue-card p-4 rounded-4 d-flex align-items-center justify-content-between shadow-lg border border-success border-opacity-10">
                <div>
                  <span className="text-secondary x-small text-uppercase fw-black tracking-widest d-block mb-1">Total Revenue</span>
                  <h2 className="text-success fw-black mb-0 h1">₹ {totalRevenue.toLocaleString()}</h2>
                </div>
                <div className="revenue-icon bg-success bg-opacity-10 p-3 rounded-circle text-success d-none d-sm-block">
                  <i className="bi bi-graph-up-arrow fs-2"></i>
                </div>
              </div>
            </div>
          </div>

          {/* Utility Bar: Search and Actions */}
          <div className="row g-3 mb-4 align-items-center bg-dark bg-opacity-25 p-3 rounded-4 border border-secondary border-opacity-10 mx-0">
            <div className="col-md-8 col-lg-6">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"></i>
                <input 
                  type="text" 
                  className="form-control bg-dark border-0 text-white ps-5 py-2 shadow-none rounded-3" 
                  placeholder="Search by ID, User, or Movie..."
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-4 col-lg-6 text-md-end">
                <button 
                  className="btn btn-sm btn-outline-secondary px-4 py-2 rounded-pill"
                  onClick={handleExportLedger}
                >
                  <i className="bi bi-download me-2"></i> Export Ledger
                </button>
            </div>
          </div>

          {/* Data Presentation Layer */}
          <div className="card bg-dark border-0 rounded-4 shadow-lg overflow-hidden" style={{ background: "#0f172a", border: "1px solid #1e293b !important" }}>
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead className="text-secondary border-bottom border-secondary border-opacity-10">
                  <tr className="x-small text-uppercase fw-bold tracking-wider">
                    <th className="ps-4 py-3">ID</th>
                    <th>User Detail</th>
                    <th>Movie & Schedule</th>
                    <th>Seats</th>
                    <th>Gross Amt</th>
                    <th>Status</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="border-0">
                  {filteredBookings.length > 0 ? (
                    filteredBookings.map((booking) => (
                      <tr key={booking._id} className="border-bottom border-secondary border-opacity-10">
                        <td className="ps-4 py-3">
                          <code className="text-danger small" style={{ cursor: 'pointer' }} onClick={() => navigator.clipboard.writeText(booking._id)} title="Click to copy ID">
                            #{booking._id?.slice(-6).toUpperCase()}
                          </code>
                        </td>
                        <td>
                          <div className="fw-bold text-white small">{booking.user?.name || "Guest"}</div>
                          <div className="text-secondary" style={{ fontSize: '10px' }}>{booking.user?.email || "N/A"}</div>
                        </td>
                        <td>
                          <div className="fw-bold text-info small">{booking.show?.movie?.title}</div>
                          <div className="text-secondary x-small">
                            {booking.show?.date ? new Date(booking.show.date).toLocaleDateString('en-GB') : "N/A"} • <span className="text-danger opacity-75">{booking.show?.time}</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {booking.seats?.map((seat, idx) => (
                              <span key={idx} className="badge bg-secondary bg-opacity-10 text-white x-small border border-secondary border-opacity-25">{seat}</span>
                            ))}
                          </div>
                        </td>
                        <td className="fw-bold text-success">₹{booking.totalAmount}</td>
                        <td>
                          <span className={`badge rounded-pill px-3 py-1 x-small fw-bold ${
                            booking.status === "Confirmed" ? "bg-success bg-opacity-10 text-success border border-success border-opacity-25" : 
                            "bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25"
                          }`}>
                            {booking.status?.toUpperCase() || "PENDING"}
                          </span>
                        </td>
                        <td className="text-center">
                          <button 
                            className="btn btn-sm btn-outline-danger action-btn mx-auto"
                            onClick={() => handleDelete(booking._id)}
                          >
                            <i className="bi bi-x-circle-fill"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center py-5">
                        <div className="opacity-25 mb-3"><i className="bi bi-inbox fs-1"></i></div>
                        <h6 className="text-secondary fw-bold tracking-widest text-uppercase">No transaction records found.</h6>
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
        .universal-admin-root {
          display: flex;
          background-color: #050505;
          min-height: 100vh;
          color: #e0e0e0;
        }

        .main-content-fluid {
          flex-grow: 1;
          transition: all 0.3s ease;
          width: 100%;
        }

        @media (min-width: 992px) {
          .main-content-fluid { margin-left: 260px; }
        }

        .fw-black { font-weight: 900; }
        .x-small { font-size: 11px; }
        .tracking-widest { letter-spacing: 2px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        
        .revenue-card {
          background: linear-gradient(135deg, #0f172a 0%, #020617 100%);
        }

        .action-btn {
          width: 32px;
          height: 32px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid rgba(220, 53, 69, 0.2);
        }

        .action-btn:hover {
          background: #dc3545;
          color: white;
          transform: scale(1.1);
          border-color: #dc3545;
        }

        .table-hover tbody tr:hover {
          background-color: rgba(255, 255, 255, 0.03) !important;
          transition: 0.2s;
        }

        .table-responsive::-webkit-scrollbar { height: 6px; }
        .table-responsive::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default ManageBookings;