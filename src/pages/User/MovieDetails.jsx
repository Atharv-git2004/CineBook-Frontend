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
          
          if (movieData.cast) {
            if (typeof movieData.cast === 'string') {
              try {
                movieData.cast = JSON.parse(movieData.cast);
              } catch (e) {
                console.error("Cast parsing failed", e);
                movieData.cast = [];
              }
            }
          } else {
            movieData.cast = [];
          }
          
          setMovie(movieData);
        }

        if (showsRes.status === 'fulfilled') setShows(showsRes.value.data);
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
    if (userRating === 0) return alert("Please select a rating!");
    if (!comment.trim()) return alert("Please write a comment!");

    setIsSubmitting(true);
    try {
      const response = await API.post(`/movies/${id}/reviews`, { 
        rating: userRating, 
        comment: comment.trim() 
      });
      
      const newReview = response.data;
      alert("Review posted! ⭐");
      setReviews(prev => [newReview, ...prev]); 
      setComment("");
      setUserRating(0);
      
      if (newReview.newAverageRating) {
        setMovie(prev => ({ ...prev, rating: newReview.newAverageRating }));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post review. Please login.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const videoId = useMemo(() => {
    if (!movie?.trailerUrl) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = movie.trailerUrl.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }, [movie?.trailerUrl]);

  const plyrSource = useMemo(() => {
    if (!videoId) return null;
    return {
      type: "video",
      sources: [{ src: videoId, provider: "youtube" }],
    };
  }, [videoId]);

  const plyrOptions = useMemo(() => ({
    autoplay: true,
    muted: true, 
    fullscreen: { enabled: true, fallback: true },
    youtube: { noCookie: true, rel: 0, showinfo: 0, iv_load_policy: 3, modestbranding: 1 }
  }), []);

  const groupedShows = useMemo(() => {
    return shows.reduce((acc, show) => {
      const tId = show.theater?._id;
      if (!tId) return acc;
      if (!acc[tId]) {
        acc[tId] = { 
          name: show.theater.name, 
          location: show.theater.city, 
          shows: [] 
        };
      }
      acc[tId].shows.push(show);
      return acc;
    }, {});
  }, [shows]);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/150?text=Profile";
    return path.startsWith('http') ? path : `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  if (loading) return (
    <div className="vh-100 d-flex flex-column justify-content-center align-items-center bg-black text-white">
      <div className="loader-ring"></div>
      <p className="mt-3 letter-spacing fw-bold opacity-50 uppercase">CINEBOOK LOADING...</p>
      <style>{`.loader-ring { width: 48px; height: 48px; border: 5px solid #333; border-bottom-color: #dc3545; border-radius: 50%; animation: rotation 1s linear infinite; } @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div className="bg-light min-vh-100 pb-5">
      <div className="movie-hero position-relative text-white" 
        style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,1)), url(${getImageUrl(movie?.bannerUrl || movie?.posterUrl)})` }}>
        <div className="container-fluid container-xxl hero-content pb-5">
          <div className="row align-items-end">
            {/* Mobile-il poster kanikkan d-none maatti, responsiveness fix cheythu */}
            <div className="col-lg-3 col-md-4 col-10 mx-auto mx-lg-0 mb-4 mb-lg-0">
              <img src={getImageUrl(movie?.posterUrl)} className="img-fluid rounded-4 shadow-2xl poster-frame" alt={movie?.title} />
            </div>
            <div className="col-lg-9 col-md-8 ps-lg-5 text-center text-md-start">
              <button onClick={() => navigate(-1)} className="btn btn-sm btn-outline-light rounded-pill px-3 mb-4 opacity-75 hover-lift">
                <i className="bi bi-arrow-left me-2"></i>GO BACK
              </button>
              <div className="rating-badge mb-3 shadow-sm mx-auto mx-md-0">
                <i className="bi bi-star-fill text-warning me-2"></i>
                <span className="fw-black fs-4">{Number(movie?.rating || 0).toFixed(1)}</span>
                <small className="opacity-50 ms-1">/10</small>
              </div>
              <h1 className="display-3 fw-black text-uppercase mb-3 responsive-title">{movie?.title}</h1>
              <div className="d-flex flex-wrap gap-2 text-uppercase justify-content-center justify-content-md-start">
                <span className="glass-pill">{movie?.language}</span>
                <span className="glass-pill">{movie?.duration} MINS</span>
                <span className="glass-pill">{Array.isArray(movie?.genre) ? movie.genre.join(', ') : movie?.genre}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid container-xxl py-5 mt-n5 position-relative z-index-2">
        <div className="row g-4 justify-content-center">
          <div className="col-12 col-xl-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="section-title text-danger">THE STORY</h5>
              <p className="text-secondary fs-6 lh-lg m-0">{movie?.description || movie?.synopsis}</p>
            </div>

            <h5 className="section-title border-start border-danger border-4 ps-3 mt-5 mb-4">SELECT SHOWTIME</h5>
            <div className="row mb-5">
              {Object.keys(groupedShows).length > 0 ? (
                Object.values(groupedShows).map((theater, idx) => (
                  <div key={idx} className="col-12 mb-3">
                    <div className="card border-0 shadow-sm rounded-4 p-4 hover-glow">
                      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start mb-3 gap-2">
                        <div>
                          <h6 className="fw-bold mb-1 fs-5">{theater.name}</h6>
                          <small className="text-muted"><i className="bi bi-geo-alt-fill me-1"></i>{theater.location}</small>
                        </div>
                      </div>
                      <div className="d-flex flex-wrap gap-2 gap-md-3 mt-2">
                        {theater.shows.map(show => (
                          <button key={show._id} className="btn-showtime flex-grow-0" onClick={() => handleBookingRedirect(show._id)}>
                            <span className="time">{show.time}</span>
                            <span className="price">₹{show.ticketPrice}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12">
                  <div className="alert alert-warning rounded-4 border-0 shadow-sm p-4 text-center">
                    <i className="bi bi-calendar-x fs-2 d-block mb-2"></i>
                    No showtimes available for this movie right now.
                  </div>
                </div>
              )}
            </div>

            <h5 className="section-title border-start border-danger border-4 ps-3 mb-4">OFFICIAL TRAILER</h5>
            <div className="rounded-4 overflow-hidden shadow-lg bg-black mb-5" style={{ minHeight: '300px' }}>
              {videoId && plyrSource ? (
                <div className="plyr-container"> 
                  <Plyr 
                    key={`plyr-${videoId}`} 
                    source={plyrSource} 
                    options={plyrOptions} 
                  />
                </div>
              ) : (
                <div className="p-5 text-center bg-white border border-dashed rounded-4">
                  <p className="text-muted mb-0 fw-bold">Trailer video is not available.</p>
                </div>
              )}
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="section-title text-danger mb-4">RATE & REVIEW</h5>
              <form onSubmit={handleReviewSubmit} className="mb-4">
                <div className="mb-3 d-flex align-items-center gap-2 flex-wrap justify-content-center justify-content-md-start">
                  <div className="d-flex">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                      <i key={star} 
                         className={`bi ${star <= (hoverRating || userRating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'} cursor-pointer fs-4 px-1`}
                         onMouseEnter={() => setHoverRating(star)}
                         onMouseLeave={() => setHoverRating(0)}
                         onClick={() => setUserRating(star)}></i>
                    ))}
                  </div>
                  <span className="ms-2 fw-black text-danger fs-5">{userRating > 0 ? `${userRating}/10` : ''}</span>
                </div>
                <textarea className="form-control bg-light border-0 p-3 mb-3" rows="3" placeholder="Write your thoughts..." value={comment} onChange={(e) => setComment(e.target.value)}></textarea>
                <div className="text-center text-md-start">
                   <button type="submit" disabled={isSubmitting} className="btn btn-danger fw-bold rounded-pill px-5 py-2 shadow-sm">{isSubmitting ? 'Posting...' : 'Post Review'}</button>
                </div>
              </form>
              <div className="reviews-list">
                <h6 className="fw-bold mb-3 border-bottom pb-2">User Reviews ({reviews.length})</h6>
                {reviews.length > 0 ? reviews.map((rev, i) => (
                  <div key={i} className="mb-3 pb-3 border-bottom last-child-border-0">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold text-dark">{rev.user?.name || 'Anonymous Critic'}</span>
                      <span className="badge bg-warning text-dark px-3 py-2 rounded-pill">{rev.rating}/10 ⭐</span>
                    </div>
                    <p className="text-secondary small mt-2 mb-0 italic">"{rev.comment}"</p>
                  </div>
                )) : <p className="text-muted small">Be the first to review this movie!</p>}
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 sticky-lg-top" style={{top: '100px'}}>
              <h5 className="section-title text-danger mb-4">CAST & CREW</h5>
              <div className="row g-3">
                {movie?.cast && movie.cast.length > 0 ? (
                  movie.cast.map((person, i) => (
                  <div key={i} className="col-12 col-md-6 col-xl-12">
                    <div className="cast-card d-flex align-items-center p-2 rounded-3">
                      <img 
                        src={getImageUrl(person.image || person.photoUrl || person.profile_path)} 
                        className="rounded-3 me-3 shadow-sm flex-shrink-0" 
                        style={{width: '60px', height: '60px', objectFit: 'cover'}} 
                        alt={person.name} 
                      />
                      <div className="overflow-hidden">
                        <h6 className="mb-0 fw-bold fs-6 text-truncate">{person.name}</h6>
                        <small className="text-danger fw-bold d-block text-uppercase" style={{fontSize: '10px'}}>
                          {person.role || person.character || person.roleName || person.designation || 'Cast Member'}
                        </small>
                      </div>
                    </div>
                  </div>
                ))) : (
                  <div className="text-center py-4 col-12">
                     <i className="bi bi-people text-muted fs-1 opacity-25"></i>
                     <p className="small text-muted mt-2">No cast information found.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .section-title { font-weight: 800; letter-spacing: 1px; font-size: 0.85rem; text-transform: uppercase; }
        .cursor-pointer { cursor: pointer; transition: 0.2s; }
        .movie-hero { background-size: cover; background-position: center top; min-height: 60vh; display: flex; align-items: flex-end; }
        .hero-content { padding-top: 120px; position: relative; z-index: 1; }
        .poster-frame { height: auto; max-height: 450px; object-fit: cover; width: 100%; border: 4px solid rgba(255,255,255,0.1); box-shadow: 0 30px 60px -12px rgba(0,0,0,0.5); }
        .responsive-title { letter-spacing: -2px; line-height: 1.1; }
        .rating-badge { background: rgba(0,0,0,0.8); padding: 10px 22px; border-radius: 15px; display: inline-block; backdrop-filter: blur(10px); color: white; border: 1px solid rgba(255,255,255,0.1); }
        .glass-pill { background: rgba(255, 255, 255, 0.15); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); padding: 8px 18px; border-radius: 50px; font-size: 11px; font-weight: 800; color: #fff; }
        .btn-showtime { background: white; border: 1px solid #dee2e6; border-radius: 14px; padding: 12px 20px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); min-width: 100px; text-align: center; }
        .btn-showtime:hover { border-color: #dc3545; background: #fff5f5; transform: scale(1.05); }
        .btn-showtime .time { display: block; font-weight: 800; color: #dc3545; font-size: 1.1rem; }
        .btn-showtime .price { font-size: 0.75rem; color: #6c757d; font-weight: 700; }
        .mt-n5 { margin-top: -5rem !important; }
        :root { --plyr-color-main: #dc3545; }
        .cast-card { transition: all 0.3s ease; border: 1px solid transparent; }
        .cast-card:hover { background: #f8f9fa; transform: translateX(5px); }

        @media (max-width: 991px) {
          .movie-hero { min-height: auto; padding-top: 50px; }
          .responsive-title { font-size: 2.5rem; }
          .mt-n5 { margin-top: -2rem !important; }
          .poster-frame { max-width: 280px; margin: 0 auto; display: block; }
        }

        @media (max-width: 576px) {
          .responsive-title { font-size: 1.8rem; }
          .display-3 { font-size: 2.2rem; }
          .hero-content { padding-top: 80px; }
          .poster-frame { max-width: 200px; }
        }
      `}</style>
    </div>
  );
};

export default MovieDetails;