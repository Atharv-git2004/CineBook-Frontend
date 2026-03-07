import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

/**
 * BookingSuccess Component
 * Displays a digital e-ticket after a successful payment transaction.
 * Features: Responsive grid, Print-ready styles, and QR code generation.
 */
const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Retrieve booking data passed via navigation state from Payment page
  const booking = location.state?.booking;

  useEffect(() => {
    // Redirect to home if no booking data is present
    if (!booking) {
      const timer = setTimeout(() => navigate('/'), 3000);
      return () => clearTimeout(timer);
    }

    // Artificial delay to allow ticket generation animation to play
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [booking, navigate]);

  // Loading State with Scanner Animation
  if (loading && booking) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center text-white" style={{ backgroundColor: "#050505" }}>
      <div className="ticket-loader mb-4">
        <div className="scanner-line"></div>
      </div>
      <h6 className="fw-black tracking-widest opacity-50 text-uppercase">Generating Your E-Ticket</h6>
      <style>{`
        .ticket-loader { width: 80px; height: 50px; border: 3px solid #dc3545; border-radius: 8px; position: relative; overflow: hidden; }
        .scanner-line { width: 100%; height: 3px; background: #dc3545; position: absolute; top: 0; animation: scan 1.5s infinite; box-shadow: 0 0 15px #dc3545; }
        @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
        .fw-black { font-weight: 900; }
        .tracking-widest { letter-spacing: 3px; }
      `}</style>
    </div>
  );

  // Error State: No Booking Data Found
  if (!booking) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center text-white bg-black p-4 text-center">
      <div className="mb-4 text-danger opacity-50">
        <i className="bi bi-exclamation-octagon" style={{ fontSize: "5rem" }}></i>
      </div>
      <h2 className="fw-black text-uppercase">Ticket Not Found</h2>
      <p className="text-secondary small">Redirecting to home...</p>
      <Link to="/" className="btn btn-danger px-5 py-3 rounded-pill mt-3 fw-bold shadow-lg text-decoration-none">
        GO TO HOME
      </Link>
    </div>
  );

  return (
    <div className="min-vh-100 py-4 py-md-5 ticket-page-bg" style={{ background: "radial-gradient(circle at center, #1a0a0c 0%, #050505 100%)" }}>
      <div className="container fluid-container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-8 col-lg-5 col-xl-4">
            
            {/* Header Success Message */}
            <div className="text-center mb-4 animate-slide-down">
              <div className="check-icon-wrap mb-3">
                <i className="bi bi-check2-all text-white"></i>
              </div>
              <h1 className="fw-black text-white mb-0 tracking-tighter">SUCCESS!</h1>
              <p className="text-danger small fw-bold tracking-widest text-uppercase">Payment Received</p>
            </div>

            {/* Main Ticket Interface */}
            <div className="ticket-wrapper shadow-2xl animate-pop-in">
              
              {/* Ticket Top Section */}
              <div className="bg-white p-4 rounded-top-5 border-bottom border-light shadow-sm">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="flex-grow-1 overflow-hidden">
                    <span className="badge bg-dark text-white x-small mb-2 px-3 py-2 rounded-pill">E-ADMIT ONE</span>
                    <h3 className="fw-black text-dark text-uppercase m-0 lh-1 text-truncate">
                      {booking.show?.movie?.title || booking.movie?.title || "Movie Ticket"}
                    </h3>
                  </div>
                  <div className="text-end ms-3">
                    <span className="text-muted x-small d-block fw-bold opacity-50">SCREEN</span>
                    <span className="text-danger fw-black fs-4">{booking.show?.screenName || "01"}</span>
                  </div>
                </div>
                <div>
                  <span className="text-muted x-small d-block fw-bold opacity-50 uppercase">Cinema Hall</span>
                  <span className="fw-bold text-dark small">{booking.show?.theater?.name || booking.theater?.name || "Premium Cinemas"}</span>
                </div>
              </div>

              {/* Perforation Effect */}
              <div className="bg-white position-relative" style={{ height: "20px" }}>
                <div className="cutout-left"></div>
                <div className="cutout-right"></div>
                <div className="dash-line"></div>
              </div>

              {/* Detail Breakdown */}
              <div className="bg-white p-4 pt-2 shadow-sm">
                <div className="row text-center mb-4 g-0 bg-light rounded-4 py-3">
                  <div className="col-4 border-end border-secondary border-opacity-10">
                    <span className="text-muted x-small d-block fw-bold opacity-50 uppercase">Date</span>
                    <span className="fw-black text-dark small">
                      {booking.show?.date ? new Date(booking.show.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'N/A'}
                    </span>
                  </div>
                  <div className="col-4 border-end border-secondary border-opacity-10">
                    <span className="text-muted x-small d-block fw-bold opacity-50 uppercase">Time</span>
                    <span className="fw-black text-dark small">{booking.show?.time || 'Showtime'}</span>
                  </div>
                  <div className="col-4">
                    <span className="text-muted x-small d-block fw-bold opacity-50 uppercase">Seats</span>
                    <span className="fw-black text-danger small">{booking.seats?.join(", ")}</span>
                  </div>
                </div>

                {/* QR Code Validation Section */}
                <div className="qr-container text-center mb-2">
                  <div className="qr-box p-3 d-inline-block rounded-4 border border-light shadow-sm bg-white">
                    <img 
                      src={booking.qrCode || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BOOKING_${booking._id}`} 
                      alt="Booking QR" 
                      style={{ width: "130px", height: "130px" }}
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-muted x-small fw-bold mb-0">BOOKING ID: {booking._id?.toUpperCase()}</p>
                    <p className="text-muted x-small opacity-50">Show this QR at the entrance</p>
                  </div>
                </div>
              </div>

              {/* Ticket Footer (Total Price) */}
              <div className="bg-dark p-4 rounded-bottom-5 d-flex justify-content-between align-items-center">
                <div>
                  <span className="text-white-50 x-small d-block opacity-50 fw-bold uppercase">Total Amount Paid</span>
                  <h3 className="text-white fw-black mb-0">₹{booking.totalAmount}</h3>
                </div>
                <div className="text-end text-success">
                  <i className="bi bi-shield-check-fill fs-1"></i>
                </div>
              </div>
            </div>

            {/* Action Buttons (Excluded from print) */}
            <div className="mt-4 d-grid gap-2 no-print pb-5">
              <button className="btn btn-danger btn-lg py-3 rounded-4 fw-black shadow-lg border-0" onClick={() => navigate("/")}>
                BACK TO HOME
              </button>
              <button className="btn btn-outline-light border-secondary border-opacity-25 py-2 rounded-4 fw-bold opacity-75" onClick={() => window.print()}>
                <i className="bi bi-printer me-2"></i> PRINT TICKET
              </button>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; letter-spacing: 1.5px; }
        .tracking-tighter { letter-spacing: -2px; }
        .uppercase { text-transform: uppercase; }
        
        /* Success Icon Wrap */
        .check-icon-wrap { width: 60px; height: 60px; background: #198754; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto; box-shadow: 0 0 20px rgba(25, 135, 84, 0.4); }
        
        /* Ticket Aesthetic Cutouts */
        .cutout-left, .cutout-right { width: 30px; height: 30px; background: #050505; border-radius: 50%; position: absolute; top: -5px; z-index: 2; }
        .cutout-left { left: -15px; }
        .cutout-right { right: -15px; }
        .dash-line { border-top: 2px dashed #f0f0f0; width: calc(100% - 40px); margin: 0 auto; position: relative; top: 10px; }
        
        /* Animations */
        .animate-slide-down { animation: slideDown 0.8s ease-out; }
        .animate-pop-in { animation: popIn 0.6s 0.2s both; }
        @keyframes slideDown { from { transform: translateY(-30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes popIn { 0% { transform: scale(0.95); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        
        /* Print Styles */
        @media print { 
          .no-print { display: none !important; } 
          body { background: white !important; }
          .ticket-page-bg { background: white !important; padding: 0 !important; }
          .cutout-left, .cutout-right { background: white !important; }
        }

        /* Ultra-wide Screen Adjustment */
        @media (min-width: 2000px) {
          .fluid-container { max-width: 1400px; }
        }
      `}</style>
    </div>
  );
};

export default BookingSuccess;