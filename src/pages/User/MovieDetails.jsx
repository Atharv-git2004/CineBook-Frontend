import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";
import TrailerPlayer from "../../components/TrailerPlayer";

const toISODate = (dateObj) => {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const addDays = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return toISODate(d);
};

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const todayStr = useMemo(() => addDays(0), []);
  const maxDateStr = useMemo(() => addDays(179), []);
  const quickDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const value = addDays(i);
      const d = new Date(`${value}T00:00:00`);
      const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "short" });
      const dayNum = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      return { value, label, dayNum };
    });
  }, []);

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [showsLoading, setShowsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedTheaterId, setSelectedTheaterId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const BASE_URL = API.defaults.baseURL?.replace("/api", "") || "http://localhost:5000";

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [movieRes, reviewsRes] = await Promise.allSettled([
          API.get(`/movies/${id}`),
          API.get(`/movies/${id}/reviews`),
        ]);

        if (movieRes.status === "fulfilled") {
          let movieData = movieRes.value.data;
          if (movieData.cast && typeof movieData.cast === "string") {
            try {
              movieData.cast = JSON.parse(movieData.cast);
            } catch (e) {
              movieData.cast = [];
            }
          }
          setMovie(movieData);
        }

        if (reviewsRes.status === "fulfilled") setReviews(reviewsRes.value.data || []);
      } catch (error) {
        console.error("Error fetching details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
    if (window.location.hash === "#trailer") {
      setTimeout(() => {
        document.getElementById("trailer")?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    } else {
      window.scrollTo(0, 0);
    }
  }, [id]);

  // Fast per-date show fetching across 6 months of continuous daily shows
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchShowsForDate = async () => {
      setShowsLoading(true);
      try {
        const res = await API.get(`/shows/movie/${id}?date=${selectedDate}`);
        if (cancelled) return;
        const showsData = Array.isArray(res.data) ? res.data : [];
        setShows(showsData);
        if (showsData.length > 0 && showsData[0].theater?._id) {
          setSelectedTheaterId((prev) =>
            showsData.some((s) => s.theater?._id === prev) ? prev : showsData[0].theater._id
          );
        } else {
          setSelectedTheaterId(null);
        }
      } catch (error) {
        if (!cancelled) setShows([]);
      } finally {
        if (!cancelled) setShowsLoading(false);
      }
    };

    fetchShowsForDate();
    return () => {
      cancelled = true;
    };
  }, [id, selectedDate]);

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
        comment: comment.trim(),
      });
      alert("Review posted!");
      setReviews((prev) => [response.data, ...prev]);
      if (response.data?.newAverageRating) {
        setMovie((prev) =>
          prev
            ? {
                ...prev,
                rating: Number(response.data.newAverageRating),
                totalReviews: (prev.totalReviews || 0) + 1,
              }
            : prev
        );
      }
      setComment("");
      setUserRating(0);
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
    return match && match[2].length === 11 ? match[2] : null;
  }, [movie?.trailerUrl]);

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

  const filteredTheaters = useMemo(() => {
    const theaters = Object.values(groupedShows);
    if (!searchTerm) return theaters;
    return theaters.filter(
      (t) =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [groupedShows, searchTerm]);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300x450?text=Poster";
    return path.startsWith("http") ? path : `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  };

  const formatShowDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-GB", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  };

  if (loading) {
    return (
      <div className="cb-page d-flex flex-column justify-content-center align-items-center">
        <div className="spinner-border text-danger mb-3" role="status"></div>
        <span className="small text-muted fw-bold text-uppercase" style={{ letterSpacing: "2px" }}>
          Loading Movie...
        </span>
      </div>
    );
  }

  return (
    <div className="cb-page pb-5">
      {/* CINEMATIC HERO BACKDROP */}
      <div className="cb-movie-hero">
        <img
          src={getImageUrl(movie?.bannerUrl || movie?.posterUrl)}
          alt={movie?.title}
          className="cb-movie-hero-bg"
        />
        <div className="cb-movie-hero-fade"></div>

        <div className="container-fluid container-xxl px-3 px-lg-4 cb-movie-hero-inner">
          <button onClick={() => navigate(-1)} className="cb-btn-ghost py-2 px-3 mb-4 small">
            <i className="bi bi-arrow-left"></i> Back
          </button>

          <div className="row align-items-end g-4">
            <div className="col-6 col-sm-4 col-lg-3 mx-auto mx-lg-0">
              <div className="cb-detail-poster">
                <img src={getImageUrl(movie?.posterUrl)} alt={movie?.title} />
              </div>
            </div>

            <div className="col-lg-9 ps-lg-4 text-center text-lg-start cb-animate-up">
              <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-lg-start mb-3">
                <span className="cb-pill cb-pill-gold">
                  <i className="bi bi-star-fill"></i>
                  {Number(movie?.rating || 0).toFixed(1)} / 10
                  <span className="opacity-75 ms-1">({movie?.totalReviews || reviews.length} reviews)</span>
                </span>
                <span className="cb-pill">{movie?.language}</span>
                <span className="cb-pill">
                  <i className="bi bi-clock me-1"></i>
                  {movie?.duration} mins
                </span>
                {movie?.isUpcoming && <span className="cb-pill cb-pill-accent">Coming Soon</span>}
              </div>

              <h1 className="cb-detail-title">{movie?.title}</h1>

              <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-lg-start mb-4">
                {(Array.isArray(movie?.genre) ? movie.genre : [movie?.genre]).filter(Boolean).map((g) => (
                  <span key={g} className="cb-genre-tag">{g}</span>
                ))}
              </div>

              <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
                <a href="#showtimes" className="cb-btn-primary">
                  <i className="bi bi-ticket-perforated-fill"></i>
                  Book Tickets
                </a>
                {videoId && (
                  <a href="#trailer" className="cb-btn-ghost">
                    <i className="bi bi-play-circle-fill"></i>
                    Official Trailer
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container-fluid container-xxl px-3 px-lg-4 py-5">
        <div className="row g-4">
          <div className="col-lg-8">
            {/* STORY */}
            <section className="cb-card p-4 mb-4">
              <div className="cb-section-eyebrow">Synopsis</div>
              <h2 className="cb-section-title fs-4 mb-3">The Story</h2>
              <p className="mb-0 lh-lg" style={{ color: "#cbd5e1" }}>
                {movie?.description || movie?.synopsis}
              </p>
            </section>

            {/* THEATER & SHOWTIME SELECTOR */}
            <section id="showtimes" className="cb-card p-4 mb-4">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
                <div>
                  <div className="cb-section-eyebrow">Pick Your Date &amp; Screen</div>
                  <h2 className="cb-section-title fs-4">Select Theater &amp; Showtime</h2>
                </div>
                <div className="cb-inline-search">
                  <i className="bi bi-search"></i>
                  <input
                    type="text"
                    placeholder="Search theater or city..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* 6-Month Date Picker Strip */}
              <div className="cb-date-strip mb-4">
                {quickDates.map((d) => (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() => setSelectedDate(d.value)}
                    className={`cb-date-pill ${selectedDate === d.value ? "active" : ""}`}
                  >
                    <small>{d.label}</small>
                    <strong>{d.dayNum}</strong>
                  </button>
                ))}
                <label className="cb-date-picker-btn" title="Pick any date within the next 6 months">
                  <i className="bi bi-calendar3"></i>
                  <input
                    type="date"
                    min={todayStr}
                    max={maxDateStr}
                    value={selectedDate}
                    onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                  />
                  <span>{quickDates.some((q) => q.value === selectedDate) ? "More Dates" : formatShowDate(selectedDate)}</span>
                </label>
              </div>

              {showsLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border spinner-border-sm text-danger me-2"></div>
                  <span className="small text-muted fw-semibold">Loading showtimes...</span>
                </div>
              ) : filteredTheaters.length > 0 ? (
                <>
                  <div className="cb-theater-selector mb-4">
                    {filteredTheaters.map((theater) => (
                      <button
                        type="button"
                        key={theater.id}
                        className={`cb-theater-option ${selectedTheaterId === theater.id ? "active" : ""}`}
                        onClick={() => setSelectedTheaterId(theater.id)}
                      >
                        <div className="cb-theater-opt-icon">
                          <i className="bi bi-building"></i>
                        </div>
                        <div className="text-start overflow-hidden">
                          <div className="cb-theater-opt-name text-truncate">{theater.name}</div>
                          <div className="cb-theater-opt-city">
                            <i className="bi bi-geo-alt-fill me-1"></i>
                            {theater.location}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedTheaterId && groupedShows[selectedTheaterId] && (
                    <div className="cb-showtimes-box">
                      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                        <h6 className="mb-0 fw-bold text-white">
                          Showtimes at{" "}
                          <span style={{ color: "#ff4750" }}>{groupedShows[selectedTheaterId].name}</span>
                        </h6>
                        <span className="small text-muted">
                          <i className="bi bi-eye me-1 text-info"></i>Includes 3D Seat View Preview
                        </span>
                      </div>

                      <div className="d-flex flex-wrap gap-3">
                        {groupedShows[selectedTheaterId].shows.map((show) => (
                          <button
                            key={show._id}
                            className="cb-showtime-chip"
                            onClick={() => handleBookingRedirect(show._id)}
                          >
                            <span className="cb-st-date">{formatShowDate(show.date)}</span>
                            <span className="cb-st-time">{show.time}</span>
                            <span className="cb-st-meta">
                              {show.screenName || "Screen 1"} • ₹{show.ticketPrice}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="cb-empty-shows">
                  <i className="bi bi-calendar-x fs-1 text-muted mb-2 d-block"></i>
                  <p className="mb-0 text-muted fw-semibold">
                    {movie?.isUpcoming
                      ? "Bookings will open closer to the release date."
                      : "No showtimes found for this selection."}
                  </p>
                </div>
              )}
            </section>

            {/* OFFICIAL TRAILER (Inline Custom Player) */}
            <section id="trailer" className="cb-card p-3 p-sm-4 mb-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                <div>
                  <div className="cb-section-eyebrow">Watch Right Here</div>
                  <h2 className="cb-section-title fs-4">Official Trailer</h2>
                </div>
                <span className="cb-pill cb-pill-accent py-1 px-3" style={{ fontSize: "11px" }}>
                  <i className="bi bi-play-btn-fill"></i> Inline Player
                </span>
              </div>
              <TrailerPlayer
                videoId={videoId}
                title={movie?.title}
                posterUrl={getImageUrl(movie?.bannerUrl || movie?.posterUrl)}
              />
            </section>

            {/* REVIEWS */}
            <section className="cb-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <div className="cb-section-eyebrow">Audience Feedback</div>
                  <h2 className="cb-section-title fs-4">Reviews &amp; Ratings</h2>
                </div>
                <span className="cb-pill cb-pill-gold">
                  <i className="bi bi-star-fill"></i> {Number(movie?.rating || 0).toFixed(1)}
                </span>
              </div>

              <form onSubmit={handleReviewSubmit} className="cb-review-form mb-4">
                <label className="small fw-bold text-uppercase mb-2 d-block" style={{ color: "#94a3b8", letterSpacing: "1px" }}>
                  Your Rating ({hoverRating || userRating}/10)
                </label>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <i
                      key={star}
                      className={`bi ${
                        star <= (hoverRating || userRating) ? "bi-star-fill text-warning" : "bi-star text-muted"
                      } cursor-pointer fs-5`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setUserRating(star)}
                    ></i>
                  ))}
                </div>
                <textarea
                  className="cb-input w-100 mb-3"
                  rows="3"
                  placeholder="Share what you loved about the movie..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
                <button type="submit" disabled={isSubmitting} className="cb-btn-primary">
                  {isSubmitting ? "Posting..." : "Post Review"}
                </button>
              </form>

              <div className="d-flex flex-column gap-3">
                {reviews.length > 0 ? (
                  reviews.map((rev, i) => (
                    <div key={rev._id || i} className="cb-review-item">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <div className="cb-reviewer-avatar">
                            {(rev.user?.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <span className="fw-bold text-white small">{rev.user?.name || "CineBook User"}</span>
                        </div>
                        <span className="cb-pill cb-pill-gold py-1 px-2" style={{ fontSize: "11px" }}>
                          <i className="bi bi-star-fill"></i> {rev.rating}/10
                        </span>
                      </div>
                      <p className="mb-0 small lh-base" style={{ color: "#cbd5e1" }}>
                        {rev.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted small mb-0">No reviews yet. Be the first to rate this movie!</p>
                )}
              </div>
            </section>
          </div>

          {/* CAST SIDEBAR */}
          <div className="col-lg-4">
            <aside className="cb-card p-4 position-sticky" style={{ top: "96px" }}>
              <div className="cb-section-eyebrow">Featured Talent</div>
              <h2 className="cb-section-title fs-4 mb-4">Cast &amp; Crew</h2>
              {movie?.cast?.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {movie.cast.map((person, i) => (
                    <div key={i} className="cb-cast-row">
                      <img
                        src={getImageUrl(person.image || person.photoUrl)}
                        alt={person.name}
                        className="cb-cast-img"
                      />
                      <div className="overflow-hidden">
                        <div className="fw-bold text-white small text-truncate">{person.name}</div>
                        <div className="cb-cast-role text-truncate">{person.roleName || person.role || "Cast"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0">No cast info available.</p>
              )}
            </aside>
          </div>
        </div>
      </div>

      <style>{`
        .cb-movie-hero {
          position: relative;
          min-height: clamp(460px, 60vh, 580px);
          display: flex;
          align-items: flex-end;
          overflow: hidden;
          background: #06070b;
        }
        .cb-movie-hero-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          filter: blur(2px) brightness(0.55);
          transform: scale(1.06);
        }
        .cb-movie-hero-fade {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(8,9,13,0.45) 0%, rgba(8,9,13,0.75) 55%, var(--cb-bg) 100%),
            linear-gradient(90deg, rgba(8,9,13,0.85) 0%, transparent 65%);
        }
        .cb-movie-hero-inner {
          position: relative;
          z-index: 4;
          padding-top: 64px;
          padding-bottom: 32px;
        }
        .cb-detail-poster {
          border-radius: 22px;
          overflow: hidden;
          aspect-ratio: 2 / 3;
          border: 1px solid rgba(255,255,255,0.16);
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.7);
        }
        .cb-detail-poster img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .cb-detail-title {
          font-family: var(--cb-font-display);
          font-size: clamp(2rem, 4.5vw, 3.8rem);
          font-weight: 900;
          letter-spacing: -1.2px;
          line-height: 1.05;
          color: #fff;
          margin: 0 0 14px;
        }
        .cb-genre-tag {
          padding: 5px 14px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          color: #e2e8f0;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
        }
        .cb-inline-search {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 999px;
          padding: 8px 16px;
          min-width: 240px;
          color: #94a3b8;
        }
        .cb-inline-search input {
          background: transparent;
          border: none;
          outline: none;
          color: #f8fafc;
          font-size: 13.5px;
          width: 100%;
        }
        .cb-date-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 4px;
          scrollbar-width: none;
        }
        .cb-date-strip::-webkit-scrollbar {
          display: none;
        }
        .cb-date-pill {
          flex-shrink: 0;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px;
          padding: 8px 14px;
          text-align: center;
          min-width: 82px;
          color: #cbd5e1;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .cb-date-pill small {
          display: block;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #8b96ad;
        }
        .cb-date-pill strong {
          display: block;
          font-size: 13px;
          font-weight: 800;
          color: #fff;
        }
        .cb-date-pill:hover {
          border-color: rgba(229,9,20,0.45);
          background: rgba(255,255,255,0.08);
        }
        .cb-date-pill.active {
          background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
          border-color: transparent;
          box-shadow: 0 8px 20px rgba(229,9,20,0.3);
        }
        .cb-date-pill.active small {
          color: rgba(255,255,255,0.85);
        }
        .cb-date-picker-btn {
          flex-shrink: 0;
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(56,189,248,0.12);
          border: 1px solid rgba(56,189,248,0.35);
          color: #bae6fd;
          border-radius: 14px;
          padding: 12px 16px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .cb-date-picker-btn:hover {
          background: rgba(56,189,248,0.22);
        }
        .cb-date-picker-btn input[type="date"] {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
          width: 100%;
          height: 100%;
        }
        .cb-theater-selector {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 12px;
        }
        .cb-theater-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          color: #e2e8f0;
          transition: all 0.22s ease;
          cursor: pointer;
        }
        .cb-theater-option:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(229,9,20,0.45);
        }
        .cb-theater-option.active {
          background: linear-gradient(135deg, rgba(229,9,20,0.24) 0%, rgba(180,7,16,0.14) 100%);
          border-color: rgba(229,9,20,0.75);
          box-shadow: 0 8px 24px rgba(229,9,20,0.22);
        }
        .cb-theater-opt-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(255,255,255,0.07);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ff4750;
          flex-shrink: 0;
        }
        .cb-theater-opt-name {
          font-size: 13.5px;
          font-weight: 800;
          color: #fff;
        }
        .cb-theater-opt-city {
          font-size: 11px;
          color: #94a3b8;
        }
        .cb-showtimes-box {
          padding-top: 20px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .cb-showtime-chip {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 14px;
          padding: 12px 18px;
          min-width: 138px;
          text-align: left;
          transition: all 0.22s ease;
          cursor: pointer;
        }
        .cb-showtime-chip:hover {
          background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
          border-color: transparent;
          transform: translateY(-3px);
          box-shadow: 0 12px 26px rgba(229,9,20,0.35);
        }
        .cb-st-date {
          display: block;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: #94a3b8;
        }
        .cb-st-time {
          display: block;
          font-family: var(--cb-font-display);
          font-size: 1.25rem;
          font-weight: 900;
          color: #fff;
          line-height: 1.2;
        }
        .cb-st-meta {
          display: block;
          font-size: 11px;
          color: #cbd5e1;
          margin-top: 2px;
        }
        .cb-showtime-chip:hover .cb-st-date,
        .cb-showtime-chip:hover .cb-st-meta {
          color: rgba(255,255,255,0.88);
        }
        .cb-empty-shows {
          background: rgba(255,255,255,0.03);
          border: 1px dashed rgba(255,255,255,0.12);
          border-radius: 16px;
          padding: 36px 20px;
          text-align: center;
        }
        .cb-trailer-frame {
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.1);
          background: #000;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
        }
        .cb-review-form {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          padding: 18px;
        }
        .cb-review-item {
          background: rgba(255,255,255,0.035);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 16px;
        }
        .cb-reviewer-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: linear-gradient(135deg, #e50914 0%, #8e060d 100%);
          color: #fff;
          font-size: 12px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cb-cast-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px;
          border-radius: 14px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
        }
        .cb-cast-img {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(229,9,20,0.45);
          flex-shrink: 0;
        }
        .cb-cast-role {
          font-size: 11px;
          font-weight: 700;
          color: #ff6b72;
        }
      `}</style>
    </div>
  );
};

export default MovieDetails;
