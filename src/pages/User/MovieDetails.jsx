import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plyr } from "plyr-react";
import "plyr-react/plyr.css";
import API from '../../api';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [userRating, setUserRating] = useState(0); 
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // New States for Theater Search and Selection
  const [selectedTheaterId, setSelectedTheaterId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const BASE_URL = API.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [movieRes, showsRes, reviewsRes] = await Promise.allSettled([
          API.get(`/movies/${id}`),
          API.get(`/shows/movie/${id}`),
          API.get(`/movies/${id}/reviews`)
        ]);

        if (movieRes.status === 'fulfilled') {
          let movieData = movieRes.value.data;
          if (movieData.cast && typeof movieData.cast === 'string') {
            try { movieData.cast = JSON.parse(movieData.cast); } 
            catch (e) { movieData.cast = []; }
          }
          setMovie(movieData);
        }

        if (showsRes.status === 'fulfilled') {
          const showsData = showsRes.value.data;
          setShows(showsData);
          // Auto-select first theater if available
          if (showsData.length > 0 && showsData[0].theater?._id) {
            setSelectedTheaterId(showsData[0].theater._id);
          }
        }
        if (reviewsRes.status === 'fulfilled') setReviews(reviewsRes.value.data || []);

      } catch (error) {
        console.error("Error fetching details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
    window.scrollTo(0, 0);
  }, [id]);

  const handleBookingRedirect = (showId) => {
    navigate(`/booking/${showId}`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (userRating === 0 || !comment.trim()) return alert("Please provide rating and comment!");

    setIsSubmitting(true);
    try {
      const response = await API.post(`/movies/${id}/reviews`, { 
        rating: userRating, 
        comment: comment.trim() 
      });
      alert("Review posted! ⭐");
      setReviews(prev => [response.data, ...prev]); 
      setComment("");
      setUserRating(0);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post review. Please login.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Video logic
  const videoId = useMemo(() => {
    if (!movie?.trailerUrl) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = movie.trailerUrl.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }, [movie?.trailerUrl]);

  const plyrSource = useMemo(() => videoId ? { type: "video", sources: [{ src: videoId, provider: "youtube" }] } : null, [videoId]);

  // Grouping shows by Theater
  const groupedShows = useMemo(() => {
    return shows.reduce((acc, show) => {
      const tId = show.theater?._id;
      if (!tId) return acc;
      if (!acc[tId]) {
        acc[tId] = { id: tId, name: show.theater.name, location: show.theater.city, shows: [] };
      }
      acc[tId].shows.push(show);
      return acc;
    }, {});
  }, [shows]);

  // Filter theaters based on search term
  const filteredTheaters = useMemo(() => {
    const theaters = Object.values(groupedShows);
    if (!searchTerm) return theaters;
    return theaters.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [groupedShows, searchTerm]);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/150?text=Poster";
    return path.startsWith('http') ? path : `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center bg-black text-white">Loading Movie...</div>;

  return (
    <div className="bg-light min-vh-100 pb-5">
      {/* HERO SECTION */}
      <div className="movie-hero position-relative text-white" 
        style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.7), rgba(0,0,0,1)), url(${getImageUrl(movie?.bannerUrl || movie?.posterUrl)})` }}>
        <div className="container-xxl hero-content pb-5">
          <div className="row align-items-end">
            <div className="col-lg-3 col-md-4 col-8 mx-auto mx-lg-0 mb-4">
              <img src={getImageUrl(movie?.posterUrl)} className="img-fluid rounded-4 shadow-lg" alt={movie?.title} />
            </div>
            <div className="col-lg-9 col-md-8 ps-lg-5 text-center text-md-start">
              <button onClick={() => navigate(-1)} className="btn btn-sm btn-outline-light rounded-pill mb-4 opacity-75">
                <i className="bi bi-arrow-left me-2"></i>GO BACK
              </button>
              <h1 className="display-4 fw-black text-uppercase mb-3">{movie?.title}</h1>
              <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start">
                <span className="glass-pill">{movie?.language}</span>
                <span className="glass-pill">{movie?.duration} MINS</span>
                <span className="glass-pill">{Array.isArray(movie?.genre) ? movie.genre.join(', ') : movie?.genre}</span>
                <span className="glass-pill text-warning">⭐ {Number(movie?.rating || 0).toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-xxl py-5 mt-n5 position-relative">
        <div className="row g-4">
          <div className="col-lg-8">
            
            {/* THEATER SEARCH & SQUARE BOXES */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <div className="mb-4">
                <h5 className="section-title text-danger mb-3">SELECT THEATER</h5>
                <div className="position-relative">
                  <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                  <input 
                    type="text" 
                    className="form-control border-0 bg-light rounded-pill ps-5 py-2" 
                    placeholder="Search by theater name or city..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Theater Grid (Square Boxes) */}
              <div className="theater-grid mb-4">
                {filteredTheaters.length > 0 ? (
                  filteredTheaters.map((theater) => (
                    <div 
                      key={theater.id} 
                      className={`theater-square-card ${selectedTheaterId === theater.id ? 'active' : ''}`}
                      onClick={() => setSelectedTheaterId(theater.id)}
                    >
                      <div className="theater-icon mb-2">
                        <i className="bi bi-building"></i>
                      </div>
                      <span className="theater-name text-uppercase">{theater.name}</span>
                      <small className="theater-loc">{theater.location}</small>
                    </div>
                  ))
                ) : (
                  <div className="w-100 text-center py-4 text-muted">No theaters found.</div>
                )}
              </div>

              {/* TICKETS (Only show for selected theater) */}
              {selectedTheaterId && groupedShows[selectedTheaterId] && (
                <div className="showtimes-section pt-4 border-top animate__animated animate__fadeIn">
                  <h6 className="fw-bold mb-3 text-dark">
                    SHOWTIMES FOR <span className="text-danger">{groupedShows[selectedTheaterId].name}</span>
                  </h6>
                  <div className="d-flex flex-wrap gap-3">
                    {groupedShows[selectedTheaterId].shows.map(show => (
                      <button key={show._id} className="btn-showtime" onClick={() => handleBookingRedirect(show._id)}>
                        <span className="time">{show.time}</span>
                        <span className="price">₹{show.ticketPrice}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* STORY & TRAILER */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="section-title text-danger mb-3">THE STORY</h5>
              <p className="text-secondary lh-lg">{movie?.description || movie?.synopsis}</p>
              
              <h5 className="section-title text-danger mt-4 mb-3">OFFICIAL TRAILER</h5>
              <div className="rounded-4 overflow-hidden bg-black shadow">
                {videoId ? (
                  <Plyr source={plyrSource} options={{ autoplay: false, muted: false }} />
                ) : (
                  <div className="p-5 text-center text-muted">Trailer not available</div>
                )}
              </div>
            </div>

            {/* REVIEWS */}
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h5 className="section-title text-danger mb-4">REVIEWS</h5>
              <form onSubmit={handleReviewSubmit} className="mb-4">
                <div className="mb-3 d-flex gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <i key={star} 
                       className={`bi ${star <= (hoverRating || userRating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'} cursor-pointer fs-5`}
                       onMouseEnter={() => setHoverRating(star)}
                       onMouseLeave={() => setHoverRating(0)}
                       onClick={() => setUserRating(star)}></i>
                  ))}
                </div>
                <textarea className="form-control bg-light border-0 p-3 mb-2" rows="3" placeholder="Share your experience..." value={comment} onChange={(e) => setComment(e.target.value)}></textarea>
                <button type="submit" disabled={isSubmitting} className="btn btn-danger rounded-pill px-4">Post Review</button>
              </form>
              <div className="review-list">
                {reviews.map((rev, i) => (
                  <div key={i} className="mb-3 border-bottom pb-2">
                    <div className="d-flex justify-content-between">
                      <span className="fw-bold">{rev.user?.name || 'User'}</span>
                      <span className="text-warning small">{rev.rating}/10 ⭐</span>
                    </div>
                    <p className="text-muted small mt-1">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CAST SIDEBAR */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '20px' }}>
              <h5 className="section-title text-danger mb-4">CAST & CREW</h5>
              {movie?.cast?.length > 0 ? (
                movie.cast.map((person, i) => (
                  <div key={i} className="d-flex align-items-center mb-3">
                    <img src={getImageUrl(person.image || person.photoUrl)} className="rounded-circle me-3" style={{ width: '50px', height: '50px', objectFit: 'cover' }} alt={person.name} />
                    <div>
                      <h6 className="mb-0 fw-bold small">{person.name}</h6>
                      <small className="text-danger" style={{ fontSize: '10px' }}>{person.roleName || person.role || 'Cast'}</small>
                    </div>
                  </div>
                ))
              ) : <p className="text-muted small">No cast info available.</p>}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .section-title { font-weight: 800; letter-spacing: 1px; font-size: 0.8rem; }
        .movie-hero { background-size: cover; background-position: center top; min-height: 50vh; display: flex; align-items: flex-end; }
        .hero-content { padding-top: 100px; }
        .glass-pill { background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); padding: 5px 15px; border-radius: 50px; font-size: 12px; }
        
        /* Theater Grid Layout */
        .theater-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fill, minmax(110px, 110px)); 
          gap: 12px; 
          justify-content: center;
        }

        /* Square Card Design */
        .theater-square-card {
          width: 110px;
          height: 110px;
          border: 2px solid #f0f0f0;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: white;
          padding: 8px;
        }

        .theater-square-card:hover {
          border-color: #dc3545;
          transform: translateY(-3px);
          box-shadow: 0 5px 15px rgba(220, 53, 69, 0.1);
        }

        .theater-square-card.active {
          border-color: #dc3545;
          background: #dc3545;
          color: white;
        }

        .theater-icon { font-size: 1.2rem; opacity: 0.7; }
        .theater-name { font-size: 11px; font-weight: 800; line-height: 1.2; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .theater-loc { font-size: 9px; opacity: 0.6; }
        .theater-square-card.active .theater-loc { color: rgba(255,255,255,0.8); }

        .btn-showtime { background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 10px 15px; transition: 0.3s; min-width: 90px; }
        .btn-showtime:hover { border-color: #dc3545; background: #fff5f5; transform: translateY(-3px); }
        .btn-showtime .time { display: block; font-weight: 800; color: #dc3545; }
        .btn-showtime .price { font-size: 11px; color: #888; }
        
        .cursor-pointer { cursor: pointer; }
        .mt-n5 { margin-top: -4rem !important; }
        @media (max-width: 768px) { 
          .display-4 { font-size: 2rem; } 
          .mt-n5 { margin-top: -2rem !important; }
          .theater-grid { grid-template-columns: repeat(3, 1fr); }
          .theater-square-card { width: auto; height: 100px; }
        }
      `}</style>
    </div>
  );
};

export default MovieDetails;