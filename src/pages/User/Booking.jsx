import { useState, useEffect, useContext, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from "../../context/AuthContext";
import API from '../../api';

const Booking = () => {
  const { showId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [show, setShow] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Data fetch cheyyunna function separate aakki
  const fetchShowDetails = async () => {
    try {
      const { data } = await API.get(`/shows/${showId}`);
      setShow(data);
    } catch (error) {
      console.error("Error fetching show", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowDetails();
    
    // 2. AUTO-REFRESH: Ella 5 second-ilum puthiya data fetch cheyyum.
    // Aarenkilum seat book cheythaal udanadi page-il update aakum.
    const interval = setInterval(() => {
      fetchShowDetails();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [showId]);

  const groupedSeats = useMemo(() => {
    if (!show || !show.seats) return {};
    return show.seats.reduce((acc, seat) => {
      const rowLabelIndex = Math.ceil(seat.seatNumber / 12); 
      const rowName = String.fromCharCode(64 + rowLabelIndex); 
      if (!acc[rowName]) acc[rowName] = [];
      acc[rowName].push(seat);
      return acc;
    }, {});
  }, [show]);

  const handleSeatClick = (seatId) => {
    // 3. STRICT TYPE CHECK: String aakki maati check cheyyunnu
    const seat = show.seats.find(s => String(s.seatNumber) === String(seatId));
    const isBooked = seat?.isBooked || (show.bookedSeats && show.bookedSeats.some(b => String(b) === String(seatId)));
    
    if (isBooked) return; 
    
    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(s => s !== seatId) 
        : prev.length < 10 ? [...prev, seatId] : (alert("Maximum 10 seats allowed per booking"), prev)
    );
  };

  const handleProceedToPayment = () => {
    if (!user) return navigate('/login');
    if (selectedSeats.length === 0) return;

    const bookingData = {
      showId: showId,
      theaterId: show.theater?._id || show.theater,
      movieId: show.movie?._id || show.movie,
      movieTitle: show.movie?.title,
      theaterName: show.theater?.name,
      seats: selectedSeats,
      totalPrice: selectedSeats.length * show.ticketPrice,
    };

    navigate('/payment', { state: { bookingData } });
  };

  // Loading state handle cheyyunnu
  if (loading && !show) return (
    <div className="loader-overlay">
        <div className="seat-spinner mb-3"></div>
        <p className="loading-text">ARRANGING YOUR SEATS...</p>
    </div>
  );

  return (
    <div className="booking-page-wrapper bg-light min-vh-100">
      <header className="booking-header shadow-lg">
        <div className="container-fluid container-xxl d-flex flex-wrap justify-content-between align-items-center py-3 px-4">
          <div className="header-info">
            <h2 className="movie-header-title">{show?.movie?.title}</h2>
            <div className="show-meta">
              <span className="badge-meta"><i className="bi bi-geo-alt-fill"></i> {show?.theater?.name}</span>
              <span className="badge-meta"><i className="bi bi-clock-fill"></i> {show?.time}</span>
            </div>
          </div>
          <button onClick={() => navigate(-1)} className="btn btn-outline-light rounded-pill btn-change">
            CHANGE SHOW
          </button>
        </div>
      </header>

      <main className="container-fluid container-xxl py-4 py-lg-5">
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <section className="card seat-map-card border-0 shadow-sm">
              <div className="screen-container text-center mb-5">
                <div className="curved-screen mx-auto"></div>
                <p className="screen-label">CINEMA SCREEN THIS WAY</p>
              </div>

              <div className="seat-grid-scroll">
                <div className="seat-grid-layout">
                  {Object.keys(groupedSeats).length > 0 ? Object.entries(groupedSeats).map(([rowName, seats]) => (
                    <div key={rowName} className="seat-row">
                      <div className="row-label">{rowName}</div>
                      <div className="row-seats">
                        {seats.map((seat) => {
                          const seatId = seat.seatNumber;
                          
                          // 4. STRING COMPARISON FIX FOR RENDER
                          const isBooked = seat.isBooked || (show.bookedSeats && show.bookedSeats.some(b => String(b) === String(seatId)));
                          const isSelected = selectedSeats.includes(seatId);
                          
                          return (
                            <button
                              key={seatId}
                              disabled={isBooked}
                              onClick={() => handleSeatClick(seatId)}
                              className={`seat-unit ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}`}
                              aria-label={`Seat ${seatId}`}
                            >
                              {seatId}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )) : (
                    <div className="empty-seat-state text-center py-5">
                      <i className="bi bi-exclamation-circle fs-1 text-muted mb-2"></i>
                      <p>No seat data available.</p>
                    </div>
                  )}
                </div>
              </div>

              <footer className="legend-footer border-top mt-5 pt-4">
                <div className="legend-item"><span className="dot dot-available"></span> Available</div>
                <div className="legend-item"><span className="dot dot-selected"></span> Selected</div>
                <div className="legend-item"><span className="dot dot-sold"></span> Sold</div>
              </footer>
            </section>
          </div>

          <aside className="col-12 col-lg-4">
            <div className="card summary-card border-0 shadow-lg sticky-sidebar">
              <div className="summary-header">
                <h6 className="m-0 text-uppercase text-white">Booking Summary</h6>
              </div>
              <div className="card-body p-4">
                <div className="summary-section">
                  <p className="label-text">Selected Seats</p>
                  <div className="selected-seats-list d-flex flex-wrap gap-2">
                    {selectedSeats.length > 0 ? selectedSeats.sort((a,b) => a-b).map(s => (
                      <span key={s} className="seat-badge">Seat {s}</span>
                    )) : <span className="placeholder-text text-muted small">Select your seats</span>}
                  </div>
                </div>

                <div className="price-breakdown border-top border-dashed pt-3 mt-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Unit Price</span>
                    <span className="fw-bold">₹{show?.ticketPrice}</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mt-3 total-row">
                    <span className="total-label">Subtotal</span>
                    <span className="total-value">₹{selectedSeats.length * (show?.ticketPrice || 0)}</span>
                  </div>
                </div>

                <button 
                  disabled={selectedSeats.length === 0}
                  onClick={handleProceedToPayment}
                  className="btn btn-payment mt-4 w-100"
                >
                  PROCEED TO PAY
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <style>{`
        .loader-overlay { height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #fff; }
        .seat-spinner { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #dc3545; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        .booking-header { background: #1a1a1a; color: #fff; }
        .movie-header-title { font-weight: 900; text-transform: uppercase; margin: 0; font-size: 1.5rem; letter-spacing: -0.5px; }
        .badge-meta { font-size: 0.85rem; font-weight: 600; color: #dc3545; margin-right: 15px; }
        
        .seat-map-card { padding: 40px 20px; border-radius: 25px; overflow: hidden; background: white; }
        .curved-screen { width: 70%; height: 6px; background: #dc3545; border-radius: 100px; box-shadow: 0 12px 30px rgba(220, 53, 69, 0.4); }
        .screen-label { font-size: 0.7rem; font-weight: 800; color: #adb5bd; margin-top: 15px; letter-spacing: 3px; }
        
        .seat-grid-layout { display: flex; flex-direction: column; align-items: center; }
        .seat-row { display: flex; align-items: center; margin-bottom: 12px; gap: 20px; }
        .row-label { width: 25px; font-weight: 800; color: #ced4da; font-size: 0.9rem; text-align: center; }
        .row-seats { display: flex; gap: 10px; }
        
        .seat-unit {
          width: 38px; height: 38px; border-radius: 10px; border: 1px solid #e9ecef;
          font-size: 11px; font-weight: 800; transition: all 0.25s ease;
          background: #fff; color: #495057; display: flex; align-items: center; justify-content: center;
          cursor: pointer;
        }

        .seat-unit.available:hover { transform: scale(1.15); border-color: #198754; color: #198754; }
        .seat-unit.selected { background: #198754 !important; color: #fff !important; border-color: #198754; }

        /* FIXED BOOKED STYLE */
        .seat-unit.booked { 
          background: #e9ecef !important; 
          color: #adb5bd !important; 
          border-color: #dee2e6 !important; 
          cursor: not-allowed !important;
          pointer-events: none; 
          text-decoration: line-through;
        }

        .legend-footer { display: flex; justify-content: center; gap: 30px; flex-wrap: wrap; }
        .legend-item { display: flex; align-items: center; font-size: 0.85rem; font-weight: 600; color: #6c757d; }
        .dot { width: 14px; height: 14px; border-radius: 4px; margin-right: 10px; }
        .dot-available { background: #fff; border: 1px solid #dee2e6; }
        .dot-selected { background: #198754; }
        .dot-sold { background: #e9ecef; border: 1px solid #dee2e6; }

        .summary-header { background: #dc3545; padding: 15px; color: #fff; text-align: center; border-radius: 25px 25px 0 0; }
        .seat-badge { background: #fff5f5; color: #dc3545; border: 1px solid #ffc1c1; padding: 6px 14px; border-radius: 12px; font-weight: 700; font-size: 0.8rem; }
        .total-value { font-weight: 900; color: #dc3545; font-size: 1.8rem; }
        .btn-payment { padding: 16px; border-radius: 18px; font-weight: 900; background: #212529; color: #fff; border: none; transition: 0.3s; }
        .btn-payment:hover:not(:disabled) { background: #000; transform: translateY(-2px); }
        .btn-payment:disabled { opacity: 0.5; cursor: not-allowed; }
        
        .sticky-sidebar { position: sticky; top: 20px; z-index: 100; border-radius: 25px; }
      `}</style>
    </div>
  );
};

export default Booking;