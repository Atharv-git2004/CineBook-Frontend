import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import Navbar from "../../components/Navbar";

/**
 * TheaterList Component
 * Renders a searchable grid of cinemas.
 * Features universal responsiveness for mobile, tablet, desktop, and ultra-wide displays.
 */
const TheaterList = () => {
  const [theaters, setTheaters] = useState([]);
  const [searchCity, setSearchCity] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTheaters = async () => {
      try {
        const { data } = await API.get('/theaters'); 
        setTheaters(data);
      } catch (error) {
        console.error("Error fetching theaters", error);
      } finally {
        // Subtle delay for smoother transition
        setTimeout(() => setLoading(false), 600);
      }
    };
    fetchTheaters();
    window.scrollTo(0, 0);
  }, []);

  const filteredTheaters = theaters.filter(t => 
    t.city?.toLowerCase().includes(searchCity.toLowerCase()) ||
    t.name?.toLowerCase().includes(searchCity.toLowerCase())
  );

  if (loading) return (
    <div className="vh-100 d-flex flex-column justify-content-center align-items-center bg-white">
      <div className="spinner-border text-danger" style={{width: '3.5rem', height: '3.5rem'}} role="status"></div>
      <span className="mt-3 fw-black text-dark opacity-50 letter-spacing-lg uppercase">Scanning Locations</span>
      <style>{`
        .letter-spacing-lg { letter-spacing: 3px; }
        .uppercase { text-transform: uppercase; font-size: 11px; font-weight: 900; }
        .fw-black { font-weight: 900; }
      `}</style>
    </div>
  );

  return (
    <div className="bg-light-soft min-vh-100">
      <Navbar />
      
      <div className="container-fluid container-xxl py-5 mt-4">
        
        {/* Header & Search Section */}
        <div className="row mb-5 justify-content-center px-3">
          <div className="col-12 col-md-10 col-lg-8 col-xl-7 text-center">
            <h1 className="display-4 fw-black text-dark mb-2">Cinemas <span className="text-danger">Near You</span></h1>
            <p className="text-secondary mb-4 fs-5 opacity-75">Explore top-rated theaters and latest showtimes.</p>
            
            <div className="search-box-wrapper shadow-sm rounded-pill bg-white p-2 d-flex align-items-center border border-light">
              <i className="bi bi-search fs-5 text-danger ms-3"></i>
              <input 
                type="text" 
                className="form-control border-0 shadow-none py-2 px-3 fs-6" 
                placeholder="Search by city or theater name..." 
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
              />
              {searchCity && (
                <button className="btn btn-light rounded-circle me-1" onClick={() => setSearchCity("")}>
                  <i className="bi bi-x"></i>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Theater Grid - Scalable from 1 to 4 columns */}
        <div className="row g-4 px-3 justify-content-center">
          {filteredTheaters.length > 0 ? (
            filteredTheaters.map((theater) => (
              <div key={theater._id} className="col-12 col-sm-10 col-md-6 col-xl-4 col-xxl-3">
                <div 
                  className="theater-card-v3 h-100 bg-white rounded-4 border-0 shadow-sm p-4 d-flex flex-column justify-content-between transition-all"
                  onClick={() => navigate(`/theater/${theater._id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="content-top">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="theater-icon-bg shadow-sm">
                        <i className="bi bi-building-check text-danger"></i>
                      </div>
                      
                      <span className="small text-muted fw-black badge bg-white text-dark rounded-pill py-2 px-3 border shadow-xs">
                        <i className="bi bi-star-fill text-warning me-1"></i> 
                        {theater.averageRating > 0 ? theater.averageRating.toFixed(1) : "NEW"}
                        {theater.numReviews > 0 && (
                          <span className="ms-1 opacity-50 fw-bold">({theater.numReviews})</span>
                        )}
                      </span>
                    </div>

                    <h4 className="fw-black text-dark mb-1 text-truncate">{theater.name}</h4>
                    <p className="text-secondary small mb-4 opacity-75 d-flex align-items-center">
                      <i className="bi bi-geo-alt-fill me-1 text-danger"></i> 
                      {theater.location}, {theater.city}
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-2">
                      {theater.amenities && theater.amenities.length > 0 ? (
                        theater.amenities.map((item, index) => (
                          <span key={index} className="tag-mini">{item}</span>
                        ))
                      ) : (
                        <>
                          <span className="tag-mini">M-Ticket</span>
                          <span className="tag-mini">4K Laser</span>
                          <span className="tag-mini">Dolby Atmos</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
                    <span className="text-success x-small-bold">
                      <i className="bi bi-patch-check-fill me-1"></i> VERIFIED
                    </span>
                    <button className="btn btn-danger btn-sm rounded-pill px-4 fw-black shadow-danger transition-all">
                      VIEW SHOWS
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5">
              <div className="no-results-icon mb-3">
                <i className="bi bi-search-heart display-1 text-muted opacity-25"></i>
              </div>
              <h3 className="text-dark fw-black">No Cinemas Found</h3>
              <p className="text-muted">We couldn't find any theaters matching your search.</p>
              <button className="btn btn-outline-danger rounded-pill fw-bold px-4 mt-2" onClick={() => setSearchCity("")}>
                Reset Search
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .bg-light-soft { background-color: #f9fbfd; }
        .fw-black { font-weight: 900; }
        .letter-spacing { letter-spacing: 1px; }
        .x-small-bold { font-size: 10px; font-weight: 900; letter-spacing: 0.5px; }
        .transition-all { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .shadow-xs { box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .shadow-danger { box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2); }
        
        .search-box-wrapper { max-width: 600px; margin: 0 auto; transition: 0.3s; }
        .search-box-wrapper:focus-within { transform: scale(1.02); border-color: #dc3545 !important; }
        
        .theater-card-v3 { border: 1px solid rgba(0,0,0,0.04) !important; overflow: hidden; position: relative; }
        .theater-card-v3:hover { transform: translateY(-10px); box-shadow: 0 25px 50px rgba(0,0,0,0.08) !important; border-color: rgba(220, 53, 69, 0.15) !important; }
        .theater-card-v3:hover .btn-danger { background: #a71d2a; transform: scale(1.05); }
        
        .theater-icon-bg { width: 48px; height: 48px; background: #fff5f5; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }
        .tag-mini { font-size: 9px; font-weight: 900; color: #7c868d; background: #f1f3f5; border: 1px solid #e9ecef; padding: 4px 12px; border-radius: 7px; text-transform: uppercase; }
        
        @media (max-width: 768px) { 
            .display-4 { font-size: 2.2rem; } 
            .theater-card-v3 { margin: 0 auto; max-width: 450px; }
        }

        /* 4K & Ultra-wide optimizations */
        @media (min-width: 2000px) {
            .theater-card-v3 { padding: 2rem !important; }
        }
      `}</style>
    </div>
  );
};

export default TheaterList;