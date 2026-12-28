import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api';
import Navbar from "../../components/Navbar";

/**
 * TheaterDetails Component
 * Displays theater info, current movie schedules, and user reviews.
 * Optimized for displays ranging from mobile to ultra-wide 4K monitors.
 */
const TheaterDetails = () => {
  const { id } = useParams();
  const [theater, setTheater] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const BASE_URL = API.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000';

  const fetchData = async () => {
    try {
      const theaterRes = await API.get(`/theaters/${id}`);
      setTheater(theaterRes.data);

      const showsRes = await API.get(`/shows/theater/${id}`); 
      if (showsRes.data) {
        const groupedByMovie = showsRes.data.reduce((acc, show) => {
          const movieId = show.movie?._id;
          if (!movieId) return acc;
          if (!acc[movieId]) {
            acc[movieId] = { movie: show.movie, timings: [] };
          }
          acc[movieId].timings.push(show);
          return acc;
        }, {});
        setShows(Object.values(groupedByMovie));
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    window.scrollTo(0, 0);
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    // Extract token from local storage
    const storedUser = localStorage.getItem("user");
    let token = null;

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        token = parsedUser?.token || parsedUser?.data?.token || parsedUser?.accessToken;
      } catch (err) {
        console.error("Token parsing error:", err);
      }
    }

    if (!token) {
      alert("Please login to submit a review");
      return;
    }

    setSubmitting(true);
    try {
      const response = await API.post(`/theaters/${id}/reviews`, { 
        rating: Number(rating), 
        comment 
      });
      
      if(response.status === 201 || response.status === 200) {
        alert("Review added successfully!");
        setComment("");
        setRating(5);
        fetchData(); 
      }
    } catch (error) {
      console.error("Review Error:", error.response);
      const errorMsg = error.response?.data?.message || "Failed to submit review.";
      alert(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300x450?text=No+Poster";
    if (path.startsWith('http')) return path;
    return `${BASE_URL}${path}`;
  };

  if (loading) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center bg-white">
      <div className="loader-dots"><span></span><span></span><span></span></div>
      <span className="fw-bold small opacity-50 mt-3 text-uppercase letter-spacing">Syncing Data</span>
    </div>
  );

  if (!theater) return (
    <div className="vh-100 d-flex flex-column align-items-center justify-content-center">
      <h3 className="fw-black">THEATER NOT FOUND</h3>
      <Link to="/" className="btn btn-danger rounded-pill px-4 mt-3 fw-bold">Return Home</Link>
    </div>
  );

  return (
    <div className="min-vh-100 bg-light-soft">
      <Navbar />
      
      {/* Dynamic Header Section */}
      <div className="bg-white border-bottom py-5 shadow-sm-soft mt-5">
        <div className="container-fluid container-xxl px-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-4">
            <div className="flex-grow-1">
              <h1 className="text-dark fw-black display-4 mb-2">{theater.name}</h1>
              <p className="text-secondary fs-5 mb-0 d-flex align-items-center">
                <i className="bi bi-geo-alt-fill text-danger me-2"></i> {theater.location}, {theater.city}
              </p>
            </div>
            <div className="text-center text-md-end">
                <div className="rating-card bg-danger text-white px-4 py-3 rounded-4 shadow-danger">
                   <span className="display-5 fw-black">{theater.averageRating ? theater.averageRating.toFixed(1) : '0.0'}</span>
                   <div className="x-small fw-black text-uppercase opacity-75">Average Rating</div>
                </div>
                <p className="x-small text-muted mt-2 fw-black letter-spacing">{theater.numReviews || 0} VERIFIED REVIEWS</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid container-xxl py-5 px-4">
        <div className="row g-5">
          
          {/* Main Content: Scheduled Shows */}
          <div className="col-12 col-xl-8 col-xxl-9">
            <h6 className="fw-black text-dark mb-4 text-uppercase letter-spacing d-flex align-items-center">
              <span className="indicator-red me-3"></span>Now Showing
            </h6>

            {shows.length > 0 ? shows.map((group) => (
              <div key={group.movie?._id} className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 movie-wide-card transition-hover">
                <div className="row g-0">
                  <div className="col-12 col-md-3 bg-dark">
                    <img src={getImageUrl(group.movie?.posterUrl)} className="w-100 h-100 object-fit-cover theater-poster" alt={group.movie?.title} />
                  </div>
                  <div className="col-12 col-md-9 p-4 p-lg-5 bg-white d-flex flex-column justify-content-center">
                    <h3 className="fw-black text-dark mb-1">{group.movie?.title}</h3>
                    <p className="text-muted small text-uppercase fw-bold mb-4">
                        <span className="text-danger">{Array.isArray(group.movie?.genre) ? group.movie.genre.join(', ') : group.movie?.genre}</span> • {group.movie?.language}
                    </p>
                    
                    <div className="d-flex flex-wrap gap-3">
                      {group.timings.map((show) => (
                        <Link key={show._id} to={`/booking/${show._id}`} className="show-btn-item text-decoration-none shadow-sm">
                          <div className="show-time">{show.time}</div>
                          <div className="show-screen">{show.screenName || "Screen 1"}</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-white p-5 rounded-4 text-center shadow-sm border border-dashed">
                <i className="bi bi-calendar-x display-4 text-muted opacity-25 d-block mb-3"></i>
                <p className="text-muted fw-bold mb-0">No shows scheduled for today. Check back later!</p>
              </div>
            )}
          </div>

          {/* Sidebar: Reviews & Rating Form */}
          <div className="col-12 col-xl-4 col-xxl-3">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 sticky-lg-top" style={{ top: '100px', zIndex: 10 }}>
              <h6 className="fw-black mb-4 text-uppercase letter-spacing border-bottom pb-2 text-danger">Rate Theater</h6>
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <label className="x-small fw-black text-muted mb-2 text-uppercase">Score</label>
                  <select className="form-select border-0 bg-light rounded-3 fw-bold py-2" value={rating} onChange={(e) => setRating(e.target.value)}>
                    <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                    <option value="4">⭐⭐⭐⭐ Very Good</option>
                    <option value="3">⭐⭐⭐ Average</option>
                    <option value="2">⭐⭐ Poor</option>
                    <option value="1">⭐ Terrible</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="x-small fw-black text-muted mb-2 text-uppercase">Your Comment</label>
                  <textarea 
                    className="form-control border-0 bg-light rounded-3 p-3 small" 
                    placeholder="Tell us about the sound, seats, and screen..." 
                    rows="4"
                    value={comment}
                    required
                    onChange={(e) => setComment(e.target.value)}
                  ></textarea>
                </div>
                <button type="submit" disabled={submitting} className="btn btn-danger w-100 rounded-pill fw-black py-3 shadow-danger mt-2 transition-all">
                  {submitting ? 'PROCESSING...' : 'SUBMIT FEEDBACK'}
                </button>
              </form>

              <hr className="my-4 opacity-10" />

              <h6 className="fw-black mb-3 text-uppercase letter-spacing small">Recent Community Reviews</h6>
              <div className="review-list custom-scrollbar" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {theater.reviews && theater.reviews.length > 0 ? (
                  [...theater.reviews].reverse().map((rev, index) => (
                    <div key={index} className="bg-light p-3 rounded-4 mb-3 border-start border-danger border-4 transition-all">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold text-dark small">{rev.name || 'Anonymous User'}</span>
                        <span className="badge bg-warning text-dark x-small rounded-pill">⭐ {rev.rating}</span>
                      </div>
                      <p className="text-secondary mb-2 small italic-text">"{rev.comment}"</p>
                      <div className="x-small text-muted opacity-75 fw-bold">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-GB') : 'Just now'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-3">
                    <p className="text-muted x-small fw-bold mb-0">No reviews yet. Share your experience!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .bg-light-soft { background-color: #f8f9fa; }
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; letter-spacing: 0.5px; }
        .letter-spacing { letter-spacing: 1.5px; }
        .shadow-danger { box-shadow: 0 10px 20px rgba(220, 53, 69, 0.2); }
        .shadow-sm-soft { box-shadow: 0 2px 15px rgba(0,0,0,0.03); }
        
        .indicator-red { width: 5px; height: 22px; background: #dc3545; border-radius: 10px; display: inline-block; }
        
        .theater-poster { min-height: 250px; }
        
        .show-btn-item { 
          background: #fff; 
          border: 1.5px solid #eee; 
          padding: 10px 20px; 
          border-radius: 14px; 
          text-align: center; 
          min-width: 100px; 
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
        }
        
        .show-btn-item:hover { 
          border-color: #dc3545; 
          background: #dc3545; 
          transform: translateY(-5px); 
        }
        .show-btn-item:hover .show-time, .show-btn-item:hover .show-screen { color: #fff; }
        
        .show-time { font-weight: 900; color: #dc3545; font-size: 1rem; transition: 0.2s; }
        .show-screen { font-size: 9px; font-weight: 800; color: #adb5bd; text-transform: uppercase; letter-spacing: 1px; transition: 0.2s; }
        
        .transition-hover { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .transition-hover:hover { transform: translateY(-5px); box-shadow: 0 15px 30px rgba(0,0,0,0.08) !important; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc3545; border-radius: 10px; }
        
        .loader-dots span { width: 12px; height: 12px; margin: 0 6px; background: #dc3545; border-radius: 50%; display: inline-block; animation: dots 0.6s infinite alternate; }
        @keyframes dots { from { opacity: 0.3; transform: scale(0.8); } to { opacity: 1; transform: scale(1.2); } }
        
        @media (max-width: 768px) {
          .display-4 { font-size: 2.5rem; }
          .theater-poster { height: 350px; }
        }
      `}</style>
    </div>
  );
};

export default TheaterDetails;