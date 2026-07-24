import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api';

/**
 * MyBookings Component
 * Displays a historical and upcoming list of movie tickets for the authenticated user.
 * Responsive Design: Grid scales from 1 column (mobile) to 3 columns (ultra-wide).
 */
const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const BASE_URL = API.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchMyBookings = async () => {
      try {
        const { data } = await API.get('/bookings/my-bookings');
        // Sort bookings by creation date (newest first)
        const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setBookings(sortedData);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        // Enforce a minimum loading time for a smoother UI transition
        setTimeout(() => setLoading(false), 800);
      }
    };
    fetchMyBookings();
    window.scrollTo(0, 0);
  }, []);

  /**
   * Checks if the show date has passed to mark ticket as expired
   */
  const isExpired = (showDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(showDate) < today;
  };

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300x450?text=No+Poster";
    if (path.startsWith('http')) return path;
    return `${BASE_URL}${path}`;
  };

  if (loading) return (
    <div className="vh-100 bg-black d-flex flex-column align-items-center justify-content-center text-white">
      <div className="ticket-loader mb-3"></div>
      <span className="small letter-spacing fw-bold opacity-50 uppercase">Retrieving your tickets...</span>
      <style>{`
        .ticket-loader {
          width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1);
          border-top-color: #dc3545; border-radius: 50%; animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .letter-spacing { letter-spacing: 2px; }
        .uppercase { text-transform: uppercase; }
      `}</style>
    </div>
  );

  return (
    <div className="min-vh-100 py-5" style={{ backgroundColor: "#0b0b0b" }}>
      <div className="container-fluid container-xxl">
        
        {/* Dashboard Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3 px-2">
          <div>
            <h1 className="text-white fw-black display-5 mb-1">My <span className="text-danger">Tickets</span></h1>
            <p className="text-muted mb-0">Manage your movie experiences and upcoming shows.</p>
          </div>
          <Link to="/" className="btn btn-outline-danger btn-sm rounded-pill px-4 fw-bold shadow-sm hover-lift">
             BOOK MORE MOVIES
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="mx-2 text-center py-5 rounded-4 border border-secondary border-opacity-10 bg-dark bg-opacity-20 shadow-lg">
            <i className="bi bi-ticket-perforated display-1 text-secondary opacity-25 mb-4 d-block"></i>
            <h3 className="text-white fw-bold">No Bookings Found</h3>
            <p className="text-secondary">Your movie history is empty. Time for a cinematic adventure?</p>
            <Link to="/" className="btn btn-danger rounded-pill px-5 mt-3 shadow-lg fw-bold">Browse Movies</Link>
          </div>
        ) : (
          <div className="row g-4 px-2">
            {bookings.map((booking) => {
              const expired = isExpired(booking.show?.date);
              
              return (
                <div key={booking._id} className="col-12 col-xl-6 col-xxl-4">
                  <div className={`ticket-wrapper position-relative h-100 ${expired ? 'expired-ticket' : ''}`}>
                    <div className="card bg-dark border-0 rounded-4 overflow-hidden shadow-lg h-100">
                      <div className="row g-0 h-100">
                        
                        {/* Movie Poster Aspect */}
                        <div className="col-4 col-sm-3 position-relative border-end border-secondary border-opacity-10">
                          <img 
                            src={getImageUrl(booking.show?.movie?.posterUrl)} 
                            className="w-100 h-100 object-fit-cover" 
                            alt="Movie Poster" 
                          />
                          {expired && <div className="expired-overlay small">PAST SHOW</div>}
                        </div>

                        {/* Ticket Details Body */}
                        <div className="col-8 col-sm-9 d-flex flex-column">
                          <div className="p-3 p-md-4 flex-grow-1 d-flex flex-column justify-content-between">
                            <div>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                 <span className="text-danger x-small fw-bold tracking-wider">ID: {booking._id.slice(-8).toUpperCase()}</span>
                                 <span className={`badge ${expired ? 'bg-secondary text-dark' : 'bg-success'} x-small opacity-75`}>
                                   {expired ? 'COMPLETED' : 'CONFIRMED'}
                                 </span>
                              </div>

                              <h4 className="text-white fw-black mb-1 text-truncate uppercase fs-5 fs-md-4">
                                {booking.show?.movie?.title}
                              </h4>
                              <p className="text-white-50 x-small mb-3 text-truncate">
                                <i className="bi bi-geo-alt-fill text-danger me-1"></i> {booking.show?.theater?.name}
                              </p>

                              <div className="row g-1 mb-3 py-3 border-top border-bottom border-secondary border-opacity-10">
                                 <div className="col-4 text-center">
                                   <p className="text-muted x-small mb-1 uppercase">Date</p>
                                   <span className="text-white small fw-bold d-block">
                                     {new Date(booking.show?.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                   </span>
                                 </div>
                                 <div className="col-4 text-center border-start border-end border-secondary border-opacity-10">
                                   <p className="text-muted x-small mb-1 uppercase">Time</p>
                                   <span className="text-white small fw-bold d-block">{booking.show?.time}</span>
                                 </div>
                                 <div className="col-4 text-center">
                                   <p className="text-muted x-small mb-1 uppercase">Seats</p>
                                   <span className="text-white small fw-bold text-truncate d-block px-1">
                                     {booking.seats?.join(", ")}
                                   </span>
                                 </div>
                              </div>
                            </div>

                            <div className="d-flex justify-content-between align-items-center mt-2">
                               <div>
                                 <p className="text-muted x-small mb-0 uppercase">Total Paid</p>
                                 <h5 className="text-white fw-black mb-0">₹{booking.totalAmount}</h5>
                               </div>
                               
                               <button 
                                 onClick={() => navigate("/booking-success", { state: { booking: booking } })}
                                 className="btn btn-danger btn-sm rounded-pill px-3 px-md-4 fw-bold transition-all shadow-danger"
                               >
                                 VIEW TICKET
                               </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                    
                    {/* Visual Cutout UI Effect */}
                    <div className="perforation-top"></div>
                    <div className="perforation-bottom"></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; letter-spacing: 1px; }
        .uppercase { text-transform: uppercase; }
        .tracking-wider { letter-spacing: 2px; }
        
        .ticket-wrapper { transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1); }
        .ticket-wrapper:hover { transform: translateY(-10px) scale(1.02); z-index: 10; }
        
        .expired-ticket { filter: grayscale(1) contrast(0.8); opacity: 0.6; }
        
        .expired-overlay {
          position: absolute; top: 0; left: 0; background: #dc3545; color: #fff;
          padding: 4px 12px; font-weight: 900; border-bottom-right-radius: 12px;
          font-size: 9px; letter-spacing: 1.5px; z-index: 2; box-shadow: 2px 2px 10px rgba(0,0,0,0.5);
        }

        .perforation-top, .perforation-bottom {
          position: absolute; left: calc(25% - 12px); width: 24px; height: 24px;
          background: #0b0b0b; border-radius: 50%; z-index: 5;
        }
        .perforation-top { top: -12px; }
        .perforation-bottom { bottom: -12px; }

        @media (max-width: 576px) {
          .perforation-top, .perforation-bottom { left: calc(33.33% - 12px); }
        }

        /* 4K and Ultra-wide enhancements */
        @media (min-width: 2000px) {
           .container-xxl { max-width: 1800px; }
        }

        .object-fit-cover { object-fit: cover; }
        .transition-all { transition: 0.3s ease; }  
        .shadow-danger { box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3); }
        .hover-lift:hover { transform: translateY(-2px); }
      `}</style>
    </div>
  );
};

export default MyBookings;