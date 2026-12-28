import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../../api";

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

const TheaterDetails = () => {
  const { id } = useParams();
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

  const [theater, setTheater] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [loading, setLoading] = useState(true);
  const [showsLoading, setShowsLoading] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const BASE_URL = API.defaults.baseURL?.replace("/api", "") || "http://localhost:5000";

  const fetchTheater = async () => {
    try {
      const theaterRes = await API.get(`/theaters/${id}`);
      setTheater(theaterRes.data);
    } catch (error) {
      console.error("Error fetching theater:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchShows = async (dateValue) => {
    setShowsLoading(true);
    try {
      const showsRes = await API.get(`/shows/theater/${id}?date=${dateValue}`);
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
      } else {
        setShows([]);
      }
    } catch (error) {
      console.error("Error fetching theater shows:", error);
      setShows([]);
    } finally {
      setShowsLoading(false);
    }
  };

  const fetchData = async () => {
    await Promise.all([fetchTheater(), fetchShows(selectedDate)]);
  };

  useEffect(() => {
    fetchTheater();
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    fetchShows(selectedDate);
  }, [id, selectedDate]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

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

    if (!token && !localStorage.getItem("token")) {
      alert("Please login to submit a review");
      return;
    }

    setSubmitting(true);
    try {
      const response = await API.post(`/theaters/${id}/reviews`, {
        rating: Number(rating),
        comment,
      });

      if (response.status === 201 || response.status === 200) {
        alert("Review added successfully!");
        setComment("");
        setRating(5);
        fetchData();
      }
    } catch (error) {
      console.error("Review Error:", error.response);
      alert(error.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300x450?text=No+Poster";
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path}`;
  };

  if (loading) {
    return (
      <div className="cb-page d-flex flex-column align-items-center justify-content-center">
        <div className="spinner-border text-danger mb-3"></div>
        <span className="small fw-bold text-uppercase text-muted" style={{ letterSpacing: "2px" }}>
          Loading Theater...
        </span>
      </div>
    );
  }

  if (!theater) {
    return (
      <div className="cb-page d-flex flex-column align-items-center justify-content-center text-center p-4">
        <h3 className="fw-black text-white">Theater Not Found</h3>
        <Link to="/theaters" className="cb-btn-primary mt-3">
          Back to Theaters
        </Link>
      </div>
    );
  }

  return (
    <div className="cb-page pb-5">
      {/* Header Banner */}
      <div className="cb-td-header py-5">
        <div className="container-fluid container-xxl px-3 px-lg-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-4">
            <div>
              <Link to="/theaters" className="cb-btn-ghost py-1 px-3 small mb-3">
                <i className="bi bi-arrow-left"></i> All Theaters
              </Link>
              <h1 className="fw-black text-white display-5 mb-2">{theater.name}</h1>
              <p className="mb-3" style={{ color: "#cbd5e1" }}>
                <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                {theater.location}, {theater.city}
                {theater.phone && (
                  <span className="ms-3 opacity-75">
                    <i className="bi bi-telephone-fill text-danger me-1"></i>
                    {theater.phone}
                  </span>
                )}
              </p>
              <div className="d-flex flex-wrap gap-2">
                {theater.amenities?.map((a, i) => (
                  <span key={i} className="cb-pill py-1 px-3" style={{ fontSize: "11px" }}>
                    {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="cb-rating-box">
              <div className="fw-black display-5 text-white lh-1">
                {theater.averageRating ? theater.averageRating.toFixed(1) : "0.0"}
              </div>
              <div className="small text-warning fw-bold mt-1">
                <i className="bi bi-star-fill me-1"></i>
                {theater.numReviews || 0} Reviews
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid container-xxl px-3 px-lg-4 py-5">
        <div className="row g-4">
          {/* Scheduled Shows */}
          <div className="col-lg-8">
            <div className="d-flex align-items-end justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <div className="cb-section-eyebrow">Now Playing Here</div>
                <h2 className="cb-section-title fs-4">Movie Showtimes</h2>
              </div>
              <label className="cb-td-date-picker">
                <i className="bi bi-calendar3 me-2"></i>
                <input
                  type="date"
                  min={todayStr}
                  max={maxDateStr}
                  value={selectedDate}
                  onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                />
                <span>{selectedDate}</span>
              </label>
            </div>

            <div className="d-flex gap-2 overflow-auto pb-2 mb-4" style={{ scrollbarWidth: "none" }}>
              {quickDates.map((d) => (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => setSelectedDate(d.value)}
                  className={`cb-td-date-pill ${selectedDate === d.value ? "active" : ""}`}
                >
                  <small>{d.label}</small>
                  <strong>{d.dayNum}</strong>
                </button>
              ))}
            </div>

            {showsLoading ? (
              <div className="cb-card p-5 text-center">
                <div className="spinner-border spinner-border-sm text-danger me-2"></div>
                <span className="small text-muted fw-semibold">Loading showtimes...</span>
              </div>
            ) : shows.length > 0 ? (
              <div className="d-flex flex-column gap-4">
                {shows.map((group) => (
                  <div key={group.movie?._id} className="cb-card overflow-hidden">
                    <div className="row g-0">
                      <div className="col-12 col-sm-3">
                        <img
                          src={getImageUrl(group.movie?.posterUrl)}
                          className="w-100 h-100 object-fit-cover"
                          style={{ minHeight: "220px", maxHeight: "280px" }}
                          alt={group.movie?.title}
                        />
                      </div>
                      <div className="col-12 col-sm-9 p-4 d-flex flex-column justify-content-center">
                        <h4 className="fw-black text-white mb-1">{group.movie?.title}</h4>
                        <p className="small fw-bold text-uppercase mb-3" style={{ color: "#94a3b8" }}>
                          <span style={{ color: "#ff4750" }}>
                            {Array.isArray(group.movie?.genre) ? group.movie.genre.join(", ") : group.movie?.genre}
                          </span>{" "}
                          • {group.movie?.language}
                        </p>

                        <div className="d-flex flex-wrap gap-2">
                          {group.timings.map((show) => (
                            <Link
                              key={show._id}
                              to={`/booking/${show._id}`}
                              className="cb-td-showtime text-decoration-none"
                            >
                              <strong>{show.time}</strong>
                              <small>{show.screenName || "Screen 1"}</small>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="cb-card p-5 text-center">
                <i className="bi bi-calendar-x display-4 text-muted opacity-25 d-block mb-3"></i>
                <p className="text-muted fw-semibold mb-0">No shows scheduled yet. Check back soon!</p>
              </div>
            )}
          </div>

          {/* Reviews Sidebar */}
          <div className="col-lg-4">
            <div className="cb-card p-4 position-sticky" style={{ top: "92px" }}>
              <div className="cb-section-eyebrow">Feedback</div>
              <h2 className="cb-section-title fs-5 mb-3">Rate This Theater</h2>

              <form onSubmit={handleReviewSubmit}>
                <select
                  className="cb-input w-100 mb-3"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  style={{ backgroundColor: "#141722" }}
                >
                  <option value="5">5 / 5 — Excellent</option>
                  <option value="4">4 / 5 — Very Good</option>
                  <option value="3">3 / 5 — Average</option>
                  <option value="2">2 / 5 — Poor</option>
                  <option value="1">1 / 5 — Terrible</option>
                </select>
                <textarea
                  className="cb-input w-100 mb-3"
                  placeholder="Share sound, screen, and seating feedback..."
                  rows="3"
                  value={comment}
                  required
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
                <button type="submit" disabled={submitting} className="cb-btn-primary w-100 py-3">
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>

              <hr className="my-4" style={{ borderColor: "rgba(255,255,255,0.08)" }} />

              <h6 className="small text-uppercase fw-bold text-muted mb-3" style={{ letterSpacing: "1.2px" }}>
                Recent Reviews
              </h6>
              <div className="d-flex flex-column gap-3" style={{ maxHeight: "360px", overflowY: "auto" }}>
                {theater.reviews?.length > 0 ? (
                  [...theater.reviews].reverse().map((rev, index) => (
                    <div key={index} className="cb-td-rev-item">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-bold text-white small">{rev.name || "User"}</span>
                        <span className="cb-pill cb-pill-gold py-0 px-2" style={{ fontSize: "10px" }}>
                          ★ {rev.rating}
                        </span>
                      </div>
                      <p className="small mb-1" style={{ color: "#cbd5e1" }}>
                        {rev.comment}
                      </p>
                      <small className="text-muted" style={{ fontSize: "10px" }}>
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString("en-GB") : "Just now"}
                      </small>
                    </div>
                  ))
                ) : (
                  <p className="text-muted small mb-0">No reviews yet. Be the first to review!</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .cb-td-header {
          background:
            radial-gradient(ellipse 60% 80% at 10% 0%, rgba(229,9,20,0.2), transparent 70%),
            rgba(12, 14, 21, 0.95);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .cb-rating-box {
          background: linear-gradient(135deg, rgba(229,9,20,0.24) 0%, rgba(160,6,14,0.12) 100%);
          border: 1px solid rgba(229,9,20,0.45);
          border-radius: 22px;
          padding: 18px 28px;
          text-align: center;
        }
        .cb-td-showtime {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 12px;
          padding: 10px 18px;
          text-align: center;
          transition: all 0.2s ease;
        }
        .cb-td-showtime strong {
          display: block;
          font-size: 1rem;
          color: #fff;
        }
        .cb-td-showtime small {
          display: block;
          font-size: 10px;
          color: #94a3b8;
          text-transform: uppercase;
        }
        .cb-td-showtime:hover {
          background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
          border-color: transparent;
          transform: translateY(-2px);
        }
        .cb-td-showtime:hover small {
          color: rgba(255,255,255,0.85);
        }
        .cb-td-rev-item {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-left: 3px solid #e50914;
          border-radius: 12px;
          padding: 12px;
        }
        .cb-td-date-pill {
          flex-shrink: 0;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 7px 14px;
          text-align: center;
          min-width: 78px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .cb-td-date-pill small {
          display: block;
          font-size: 9.5px;
          text-transform: uppercase;
          color: #8b96ad;
        }
        .cb-td-date-pill strong {
          display: block;
          font-size: 12.5px;
          color: #fff;
        }
        .cb-td-date-pill.active {
          background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
          border-color: transparent;
        }
        .cb-td-date-pill.active small {
          color: rgba(255,255,255,0.85);
        }
        .cb-td-date-picker {
          position: relative;
          display: inline-flex;
          align-items: center;
          background: rgba(56,189,248,0.12);
          border: 1px solid rgba(56,189,248,0.35);
          color: #bae6fd;
          border-radius: 999px;
          padding: 7px 14px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .cb-td-date-picker input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
          width: 100%;
          height: 100%;
        }
      `}</style>
    </div>
  );
};

export default TheaterDetails;
