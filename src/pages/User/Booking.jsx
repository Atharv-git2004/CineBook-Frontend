import { useState, useEffect, useContext, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../api";

const SEATS_PER_ROW = 12;

/**
 * Computes realistic auditorium viewing geometry for a given seat number.
 */
const getSeatViewMetrics = (seatNumber, totalSeats) => {
  const totalRows = Math.max(1, Math.ceil((totalSeats || 60) / SEATS_PER_ROW));
  const rowIndex = Math.max(0, Math.ceil(seatNumber / SEATS_PER_ROW) - 1);
  const colIndex = (seatNumber - 1) % SEATS_PER_ROW; // 0..11
  const rowLabel = String.fromCharCode(65 + rowIndex);
  const colNumber = colIndex + 1;

  // Normalized coordinates: rowNorm 0 = front row, 1 = back row; colNorm -1 = far left, +1 = far right
  const rowNorm = totalRows === 1 ? 0.5 : rowIndex / (totalRows - 1);
  const colNorm = (colIndex - (SEATS_PER_ROW - 1) / 2) / ((SEATS_PER_ROW - 1) / 2);

  // Horizontal viewing angle (degrees) and camera shift
  const rotateY = -colNorm * 26;
  const translateX = -colNorm * 24;

  // Vertical tilt & screen scale (closer seats see a taller, closer screen tilted slightly up)
  const scale = 1.24 - rowNorm * 0.52;
  const rotateX = 11 - rowNorm * 12;
  const translateY = -6 + rowNorm * 10;

  // Estimated distance in meters from screen
  const distanceMeters = (4.8 + rowIndex * 2.15 + Math.abs(colNorm) * 1.1).toFixed(1);
  const angleDeg = Math.round(Math.abs(colNorm) * 28);
  const sideLabel = Math.abs(colNorm) < 0.2 ? "Center" : colNorm < 0 ? "Left" : "Right";

  // Tier classification
  let tier = "Prime";
  let tierKey = "prime";
  if (rowIndex === totalRows - 1 && totalRows >= 3) {
    tier = "VIP Recliner";
    tierKey = "vip";
  } else if (rowIndex === 0) {
    tier = "Classic";
    tierKey = "classic";
  }

  // View quality score (peaks in middle rows, center columns)
  const rowPenalty = Math.abs(rowNorm - 0.58) * 3.1;
  const colPenalty = Math.abs(colNorm) * 2.2;
  const score = Math.max(6.2, Math.min(9.9, 10 - rowPenalty - colPenalty)).toFixed(1);

  let viewLabel = "Great View";
  if (Number(score) >= 9.2) viewLabel = "Sweet Spot • Best View";
  else if (rowIndex === 0) viewLabel = "Front Row • Up Close";
  else if (rowIndex === totalRows - 1) viewLabel = "Panoramic Rear View";
  else if (Math.abs(colNorm) > 0.65) viewLabel = "Side Angle View";

  // Number of foreground seat rows subtly silhouetted in the preview
  const rowsInFront = Math.min(rowIndex, 3);

  return {
    seatCode: `${rowLabel}${colNumber}`,
    rowLabel,
    colNumber,
    rowIndex,
    colIndex,
    totalRows,
    rowNorm,
    colNorm,
    rotateY,
    rotateX,
    scale,
    translateX,
    translateY,
    distanceMeters,
    angleDeg,
    sideLabel,
    tier,
    tierKey,
    score,
    viewLabel,
    rowsInFront,
  };
};

const extractYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

/**
 * Interactive 3D auditorium screen preview rendered from the perspective of a chosen seat.
 * Plays the movie's actual trailer live on the angled 3D cinema screen.
 */
const ScreenViewPreview = ({
  metrics,
  bannerUrl,
  videoId,
  movieTitle,
  expanded = false,
  paused = false,
  onExpand,
  onClose,
}) => {
  const [playTrailer, setPlayTrailer] = useState(true);
  const [muted, setMuted] = useState(true);

  if (!metrics) return null;

  const shouldRenderIframe = Boolean(videoId && playTrailer && !paused);
  const embedSrc = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&disablekb=1&fs=0`
    : null;

  return (
    <div className={`cb-view-shell ${expanded ? "expanded" : ""}`}>
      <div className="d-flex align-items-center justify-content-between mb-2 gap-2">
        <div className="d-flex align-items-center gap-2 overflow-hidden">
          <span className="cb-view-dot flex-shrink-0"></span>
          <span className="fw-bold text-white small text-truncate">
            View from Seat <span style={{ color: "#38bdf8" }}>{metrics.seatCode}</span>
          </span>
          <span className={`cb-tier-mini flex-shrink-0 ${metrics.tierKey}`}>{metrics.tier}</span>
        </div>

        <div className="d-flex align-items-center gap-1 flex-shrink-0">
          {videoId && (
            <>
              <button
                type="button"
                className="cb-icon-btn"
                onClick={() => setMuted((m) => !m)}
                title={muted ? "Unmute trailer audio" : "Mute trailer audio"}
                aria-label={muted ? "Unmute trailer" : "Mute trailer"}
              >
                <i className={`bi ${muted ? "bi-volume-mute-fill" : "bi-volume-up-fill"}`}></i>
              </button>
              <button
                type="button"
                className="cb-icon-btn"
                onClick={() => setPlayTrailer((p) => !p)}
                title={playTrailer ? "Pause trailer preview" : "Play trailer preview"}
                aria-label={playTrailer ? "Pause preview" : "Play preview"}
              >
                <i className={`bi ${playTrailer ? "bi-pause-fill" : "bi-play-fill"}`}></i>
              </button>
            </>
          )}

          {expanded ? (
            <button type="button" className="cb-icon-btn" onClick={onClose} aria-label="Close expanded view">
              <i className="bi bi-x-lg"></i>
            </button>
          ) : (
            <button type="button" className="cb-icon-btn" onClick={onExpand} title="Expand full screen view">
              <i className="bi bi-arrows-fullscreen"></i>
            </button>
          )}
        </div>
      </div>

      {/* 3D Auditorium Stage */}
      <div className={`cb-auditorium-viewport ${expanded ? "expanded" : ""}`}>
        {/* Ceiling ambient lights */}
        <div className="cb-auditorium-ceiling"></div>

        {/* Left & Right acoustic theater walls */}
        <div className="cb-wall cb-wall-left"></div>
        <div className="cb-wall cb-wall-right"></div>

        {/* Glowing projection light bounce from screen */}
        <div
          className="cb-screen-ambient"
          style={{
            backgroundImage: bannerUrl ? `url(${bannerUrl})` : "none",
          }}
        ></div>

        {/* 3D Positioned Virtual Screen */}
        <div className="cb-screen-perspective-plane">
          <div
            className="cb-virtual-screen"
            style={{
              transform: `translate3d(${metrics.translateX}%, ${metrics.translateY}%, 0) rotateY(${metrics.rotateY}deg) rotateX(${metrics.rotateX}deg) scale(${metrics.scale})`,
            }}
          >
            {/* Poster stays underneath as instant backdrop while trailer loads */}
            {bannerUrl ? (
              <img src={bannerUrl} alt={movieTitle || "Movie Screen"} className="cb-virtual-screen-img" />
            ) : (
              <div className="cb-virtual-screen-fallback">
                <span>{movieTitle || "CINEMA SCREEN"}</span>
              </div>
            )}

            {/* Live Trailer Projected Onto the 3D Angled Screen */}
            {shouldRenderIframe && (
              <iframe
                key={`${videoId}-${muted ? "m" : "u"}-${expanded ? "exp" : "mini"}`}
                src={embedSrc}
                title={`${movieTitle || "Movie"} screen preview trailer`}
                className="cb-virtual-screen-video"
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}

            <div className="cb-virtual-screen-sheen"></div>
            <div className="cb-virtual-screen-vignette"></div>
          </div>
        </div>

        {/* Silhouetted foreground seats representing rows ahead of this seat */}
        <div className="cb-foreground-rows">
          {Array.from({ length: metrics.rowsInFront }).map((_, rIdx) => {
            const depth = rIdx + 1;
            return (
              <div
                key={rIdx}
                className="cb-fg-row"
                style={{
                  transform: `translateX(${-metrics.colNorm * (4 + depth * 2)}%) scale(${0.78 + depth * 0.1})`,
                  opacity: 0.48 + depth * 0.16,
                  bottom: `${-6 + (metrics.rowsInFront - rIdx) * 11}px`,
                }}
              >
                {Array.from({ length: 11 }).map((__, sIdx) => (
                  <span key={sIdx} className="cb-fg-seat"></span>
                ))}
              </div>
            );
          })}
        </div>

        {/* Angle indicator badge */}
        <div className="cb-camera-badge">
          <i className="bi bi-camera-video me-1"></i>
          {metrics.viewLabel}
        </div>

        {/* Live playing indicator */}
        {shouldRenderIframe && (
          <div className="cb-live-trailer-badge">
            <span className="cb-live-dot" style={{ width: "6px", height: "6px", background: "#ff2530", boxShadow: "0 0 8px #ff2530" }}></span>
            LIVE TRAILER
          </div>
        )}
      </div>

      {/* Seat View Metrics */}
      <div className="cb-view-metrics mt-2">
        <div className="cb-metric-box">
          <small>Distance</small>
          <strong>~{metrics.distanceMeters} m</strong>
        </div>
        <div className="cb-metric-box">
          <small>Angle</small>
          <strong>
            {metrics.angleDeg}° {metrics.sideLabel}
          </strong>
        </div>
        <div className="cb-metric-box">
          <small>View Score</small>
          <strong style={{ color: "#f5b942" }}>
            <i className="bi bi-star-fill me-1"></i>
            {metrics.score}
          </strong>
        </div>
      </div>
    </div>
  );
};

const Booking = () => {
  const { showId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [show, setShow] = useState(null);
  const [fallbackTrailerUrl, setFallbackTrailerUrl] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [previewSeat, setPreviewSeat] = useState(null);
  const [showFullView, setShowFullView] = useState(false);
  const [loading, setLoading] = useState(true);

  const BASE_URL = API.defaults.baseURL?.replace(/\/api\/?$/, "") || "http://localhost:5000";

  // 1. Separate helper function to fetch show details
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

    // 2. AUTO-REFRESH: Fetch latest seat data every 5 seconds
    // so any seat booked by another user updates immediately.
    const interval = setInterval(() => {
      fetchShowDetails();
    }, 5000);

    return () => clearInterval(interval);
  }, [showId]);

  // Default preview seat to a center sweet-spot seat once show data loads
  useEffect(() => {
    if (show?.seats?.length && previewSeat === null) {
      const total = show.totalSeats || show.seats.length;
      const totalRows = Math.max(1, Math.ceil(total / SEATS_PER_ROW));
      const idealRow = Math.floor(totalRows * 0.55);
      const defaultSeat = Math.min(total, idealRow * SEATS_PER_ROW + 6);
      setPreviewSeat(defaultSeat);
    }
  }, [show, previewSeat]);

  const groupedRows = useMemo(() => {
    if (!show || !show.seats) return [];
    const map = show.seats.reduce((acc, seat) => {
      const rowLabelIndex = Math.ceil(seat.seatNumber / SEATS_PER_ROW);
      const rowName = String.fromCharCode(64 + rowLabelIndex);
      if (!acc[rowName]) acc[rowName] = [];
      acc[rowName].push(seat);
      return acc;
    }, {});

    const entries = Object.entries(map);
    const totalRows = entries.length;
    return entries.map(([rowName, seats], idx) => {
      let tier = "Prime";
      let tierKey = "prime";
      if (idx === totalRows - 1 && totalRows >= 3) {
        tier = "VIP Recliner";
        tierKey = "vip";
      } else if (idx === 0) {
        tier = "Classic";
        tierKey = "classic";
      }
      return { rowName, seats, tier, tierKey, rowIndex: idx };
    });
  }, [show]);

  const getImageUrl = (path) => {
    if (!path) return "";
    return path.startsWith("http") ? path : `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  };

  // Fallback fetch if an older backend deployment omits movie.trailerUrl in /shows/:id
  useEffect(() => {
    const movieId = show?.movie?._id;
    if (!movieId || show?.movie?.trailerUrl || fallbackTrailerUrl) return;
    let cancelled = false;
    API.get(`/movies/${movieId}`)
      .then((res) => {
        if (!cancelled && res.data?.trailerUrl) {
          setFallbackTrailerUrl(res.data.trailerUrl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [show?.movie?._id, show?.movie?.trailerUrl, fallbackTrailerUrl]);

  const bannerUrl = getImageUrl(show?.movie?.bannerUrl || show?.movie?.posterUrl);
  const trailerVideoId = useMemo(
    () => extractYouTubeId(show?.movie?.trailerUrl || fallbackTrailerUrl),
    [show?.movie?.trailerUrl, fallbackTrailerUrl]
  );

  const previewMetrics = useMemo(() => {
    if (!previewSeat || !show) return null;
    return getSeatViewMetrics(previewSeat, show.totalSeats || show.seats?.length || 60);
  }, [previewSeat, show]);

  const handleSeatClick = (seatId) => {
    // Always update the live "View from Seat" camera on click
    setPreviewSeat(seatId);

    // 3. STRICT TYPE CHECK: Compare seat numbers as strings
    const seat = show.seats.find((s) => String(s.seatNumber) === String(seatId));
    const isBooked = seat?.isBooked || (show.bookedSeats && show.bookedSeats.some((b) => String(b) === String(seatId)));

    if (isBooked) return;

    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : prev.length < 10
        ? [...prev, seatId]
        : (alert("Maximum 10 seats allowed per booking"), prev)
    );
  };

  const formatSeatCode = (seatNum) => {
    const rowIdx = Math.ceil(seatNum / SEATS_PER_ROW);
    const rowLabel = String.fromCharCode(64 + rowIdx);
    const col = ((seatNum - 1) % SEATS_PER_ROW) + 1;
    return `${rowLabel}${col}`;
  };

  const handleProceedToPayment = () => {
    if (!user) return navigate("/login");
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

    navigate("/payment", { state: { bookingData } });
  };

  // Handle initial loading state
  if (loading && !show) {
    return (
      <div className="cb-page d-flex flex-column justify-content-center align-items-center">
        <div className="spinner-border text-danger mb-3" style={{ width: "3rem", height: "3rem" }}></div>
        <p className="fw-bold small text-uppercase text-muted" style={{ letterSpacing: "2px" }}>
          Arranging your auditorium...
        </p>
      </div>
    );
  }

  return (
    <div className="cb-page pb-5">
      {/* BOOKING HEADER */}
      <header className="cb-booking-header">
        <div className="container-fluid container-xxl px-3 px-lg-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            {show?.movie?.posterUrl && (
              <img
                src={getImageUrl(show.movie.posterUrl)}
                alt={show.movie.title}
                className="cb-hdr-poster d-none d-sm-block"
              />
            )}
            <div>
              <h2 className="cb-hdr-title mb-1">{show?.movie?.title}</h2>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="cb-hdr-meta">
                  <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                  {show?.theater?.name}
                </span>
                <span className="cb-hdr-meta">
                  <i className="bi bi-display text-info me-1"></i>
                  {show?.screenName || "Screen 1"}
                </span>
                <span className="cb-hdr-meta">
                  <i className="bi bi-calendar3 text-warning me-1"></i>
                  {show?.date}
                </span>
                <span className="cb-hdr-meta">
                  <i className="bi bi-clock-fill text-danger me-1"></i>
                  {show?.time}
                </span>
                <span className="cb-hdr-meta text-success">
                  <span className="cb-live-dot me-1"></span>Live Seats
                </span>
              </div>
            </div>
          </div>

          <button onClick={() => navigate(-1)} className="cb-btn-ghost py-2 px-4 small">
            <i className="bi bi-arrow-left"></i> Change Show
          </button>
        </div>
      </header>

      <main className="container-fluid container-xxl px-3 px-lg-4 py-4">
        <div className="row g-4">
          {/* LEFT: AUDITORIUM SEAT MAP */}
          <div className="col-12 col-xl-8">
            <section className="cb-card p-3 p-md-4 p-lg-5 cb-auditorium-card">
              {/* REALISTIC CURVED 3D CINEMA SCREEN */}
              <div className="cb-screen-stage text-center mb-5">
                <svg className="cb-screen-arc" viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="cbScreenGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgba(56,189,248,0.2)" />
                      <stop offset="25%" stopColor="rgba(255,255,255,0.92)" />
                      <stop offset="50%" stopColor="#ffffff" />
                      <stop offset="75%" stopColor="rgba(255,255,255,0.92)" />
                      <stop offset="100%" stopColor="rgba(56,189,248,0.2)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 18 36 Q 300 -10 582 36"
                    fill="none"
                    stroke="url(#cbScreenGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="cb-screen-light-cone"></div>
                <div className="cb-screen-caption">
                  <span>ALL EYES THIS WAY</span>
                  <small>4K LASER • DOLBY ATMOS</small>
                </div>
              </div>

              {/* SEAT GRID WITH CENTER AISLE & TIER DIVIDERS */}
              <div className="cb-seat-scroll">
                <div className="cb-seat-map">
                  {groupedRows.length > 0 ? (
                    groupedRows.map((row, idx) => {
                      const prevTier = idx > 0 ? groupedRows[idx - 1].tierKey : null;
                      const showTierHeader = row.tierKey !== prevTier;
                      const leftHalf = row.seats.slice(0, 6);
                      const rightHalf = row.seats.slice(6);

                      return (
                        <div key={row.rowName}>
                          {showTierHeader && (
                            <div className={`cb-tier-divider ${row.tierKey}`}>
                              <span>
                                {row.tierKey === "vip" && <i className="bi bi-gem me-1"></i>}
                                {row.tierKey === "prime" && <i className="bi bi-star-fill me-1"></i>}
                                {row.tier} — ₹{show?.ticketPrice}
                              </span>
                            </div>
                          )}

                          <div
                            className="cb-seat-row"
                            style={{
                              transform: `scale(${0.95 + idx * 0.012})`,
                            }}
                          >
                            <div className="cb-row-label">{row.rowName}</div>

                            <div className="cb-row-wing">
                              {leftHalf.map((seat) => {
                                const seatId = seat.seatNumber;
                                const isBooked =
                                  seat.isBooked ||
                                  (show.bookedSeats && show.bookedSeats.some((b) => String(b) === String(seatId)));
                                const isSelected = selectedSeats.includes(seatId);
                                const isPreview = previewSeat === seatId;
                                const seatCode = formatSeatCode(seatId);

                                return (
                                  <button
                                    key={seatId}
                                    type="button"
                                    onMouseEnter={() => setPreviewSeat(seatId)}
                                    onClick={() => handleSeatClick(seatId)}
                                    className={`cb-seat ${row.tierKey} ${
                                      isBooked ? "booked" : isSelected ? "selected" : "available"
                                    } ${isPreview ? "previewing" : ""}`}
                                    title={`${seatCode} • ${row.tier}${isBooked ? " (Sold — click to preview view)" : ""}`}
                                    aria-label={`Seat ${seatCode}`}
                                  >
                                    <span className="cb-seat-head"></span>
                                    <span className="cb-seat-num">{seatId}</span>
                                    <span className="cb-seat-arm left"></span>
                                    <span className="cb-seat-arm right"></span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="cb-aisle-gap"></div>

                            <div className="cb-row-wing">
                              {rightHalf.map((seat) => {
                                const seatId = seat.seatNumber;
                                const isBooked =
                                  seat.isBooked ||
                                  (show.bookedSeats && show.bookedSeats.some((b) => String(b) === String(seatId)));
                                const isSelected = selectedSeats.includes(seatId);
                                const isPreview = previewSeat === seatId;
                                const seatCode = formatSeatCode(seatId);

                                return (
                                  <button
                                    key={seatId}
                                    type="button"
                                    onMouseEnter={() => setPreviewSeat(seatId)}
                                    onClick={() => handleSeatClick(seatId)}
                                    className={`cb-seat ${row.tierKey} ${
                                      isBooked ? "booked" : isSelected ? "selected" : "available"
                                    } ${isPreview ? "previewing" : ""}`}
                                    title={`${seatCode} • ${row.tier}${isBooked ? " (Sold — click to preview view)" : ""}`}
                                    aria-label={`Seat ${seatCode}`}
                                  >
                                    <span className="cb-seat-head"></span>
                                    <span className="cb-seat-num">{seatId}</span>
                                    <span className="cb-seat-arm left"></span>
                                    <span className="cb-seat-arm right"></span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="cb-row-label">{row.rowName}</div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-5 text-muted">
                      <i className="bi bi-exclamation-circle fs-1 mb-2 d-block"></i>
                      <p>No seat data available.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* LEGEND */}
              <footer className="cb-legend mt-5 pt-4">
                <div className="cb-legend-item"><span className="cb-swatch available"></span> Available</div>
                <div className="cb-legend-item"><span className="cb-swatch vip"></span> VIP Recliner</div>
                <div className="cb-legend-item"><span className="cb-swatch selected"></span> Selected</div>
                <div className="cb-legend-item"><span className="cb-swatch booked"></span> Sold</div>
                <div className="cb-legend-item"><span className="cb-swatch preview"></span> View Focus</div>
              </footer>
              <p className="text-center text-muted small mt-3 mb-0">
                <i className="bi bi-eye me-1 text-info"></i>
                Hover or tap any seat to preview your exact view of the screen.
              </p>
            </section>
          </div>

          {/* RIGHT SIDEBAR: LIVE 3D VIEW FROM SEAT + BOOKING SUMMARY */}
          <aside className="col-12 col-xl-4">
            <div className="position-sticky d-flex flex-column gap-4" style={{ top: "92px" }}>
              {/* LIVE 3D SCREEN VIEW PREVIEW */}
              <div className="cb-card p-3 p-md-4">
                <ScreenViewPreview
                  metrics={previewMetrics}
                  bannerUrl={bannerUrl}
                  videoId={trailerVideoId}
                  movieTitle={show?.movie?.title}
                  paused={showFullView}
                  onExpand={() => setShowFullView(true)}
                />
              </div>

              {/* BOOKING SUMMARY */}
              <div className="cb-card overflow-hidden">
                <div className="cb-summary-header">
                  <span>BOOKING SUMMARY</span>
                  <span className="cb-seat-count-pill">{selectedSeats.length} / 10</span>
                </div>

                <div className="p-4">
                  <div className="mb-3">
                    <div className="small text-uppercase fw-bold text-muted mb-2" style={{ letterSpacing: "1px", fontSize: "10px" }}>
                      Selected Seats
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {selectedSeats.length > 0 ? (
                        [...selectedSeats]
                          .sort((a, b) => a - b)
                          .map((s) => (
                            <span key={s} className="cb-selected-chip">
                              {formatSeatCode(s)} <small className="opacity-75">#{s}</small>
                              <button
                                type="button"
                                onClick={() => setSelectedSeats((prev) => prev.filter((id) => id !== s))}
                                aria-label={`Remove seat ${formatSeatCode(s)}`}
                              >
                                ×
                              </button>
                            </span>
                          ))
                      ) : (
                        <span className="small text-muted">Tap seats on the map to select.</span>
                      )}
                    </div>
                  </div>

                  <div className="cb-price-box mt-4 pt-3">
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-muted">Ticket Price</span>
                      <span className="text-white fw-bold">
                        ₹{show?.ticketPrice} × {selectedSeats.length}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-end mt-3 pt-3 border-top border-secondary border-opacity-25">
                      <span className="text-uppercase fw-bold small text-muted" style={{ letterSpacing: "1px" }}>
                        Total Payable
                      </span>
                      <span className="cb-total-price">₹{selectedSeats.length * (show?.ticketPrice || 0)}</span>
                    </div>
                  </div>

                  <button
                    disabled={selectedSeats.length === 0}
                    onClick={handleProceedToPayment}
                    className="cb-btn-primary w-100 mt-4 py-3"
                  >
                    <i className="bi bi-lock-fill"></i>
                    {selectedSeats.length > 0
                      ? `PROCEED TO PAY • ₹${selectedSeats.length * (show?.ticketPrice || 0)}`
                      : "SELECT SEATS TO CONTINUE"}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* EXPANDED 3D SEAT VIEW MODAL */}
      {showFullView && previewMetrics && (
        <div className="cb-modal-backdrop" onClick={() => setShowFullView(false)}>
          <div className="cb-modal-card cb-card p-3 p-md-4" onClick={(e) => e.stopPropagation()}>
            <ScreenViewPreview
              metrics={previewMetrics}
              bannerUrl={bannerUrl}
              videoId={trailerVideoId}
              movieTitle={show?.movie?.title}
              expanded={true}
              onClose={() => setShowFullView(false)}
            />
          </div>
        </div>
      )}

      <style>{`
        .cb-booking-header {
          background: rgba(11, 13, 19, 0.92);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(18px);
        }
        .cb-hdr-poster {
          width: 48px;
          height: 70px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.16);
        }
        .cb-hdr-title {
          font-family: var(--cb-font-display);
          font-size: clamp(1.25rem, 2.2vw, 1.65rem);
          font-weight: 900;
          color: #fff;
          letter-spacing: -0.4px;
        }
        .cb-hdr-meta {
          font-size: 12.5px;
          color: #b4bfd2;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
        }

        /* Curved 3D Screen */
        .cb-auditorium-card {
          background: radial-gradient(ellipse 80% 35% at 50% 0%, rgba(56, 189, 248, 0.14), rgba(16, 19, 28, 0.98) 70%);
        }
        .cb-screen-stage {
          position: relative;
          max-width: 620px;
          margin: 0 auto;
        }
        .cb-screen-arc {
          width: 100%;
          height: 44px;
          filter: drop-shadow(0 0 14px rgba(186, 230, 253, 0.7));
        }
        .cb-screen-light-cone {
          height: 48px;
          margin: -18px auto 0;
          width: 88%;
          background: linear-gradient(180deg, rgba(186, 230, 253, 0.22) 0%, transparent 100%);
          clip-path: polygon(4% 0%, 96% 0%, 100% 100%, 0% 100%);
          pointer-events: none;
        }
        .cb-screen-caption {
          margin-top: -18px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .cb-screen-caption span {
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 3.5px;
          color: #bae6fd;
        }
        .cb-screen-caption small {
          font-size: 9px;
          letter-spacing: 1.5px;
          color: #64748b;
          margin-top: 2px;
        }

        /* Seat Map */
        .cb-seat-scroll {
          overflow-x: auto;
          padding: 8px 4px;
        }
        .cb-seat-map {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 590px;
          gap: 6px;
        }
        .cb-tier-divider {
          width: 100%;
          max-width: 590px;
          text-align: center;
          margin: 14px auto 10px;
          position: relative;
        }
        .cb-tier-divider::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 50%;
          height: 1px;
          background: rgba(255,255,255,0.08);
        }
        .cb-tier-divider span {
          position: relative;
          background: #141722;
          padding: 4px 14px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.1);
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1.4px;
          color: #94a3b8;
        }
        .cb-tier-divider.vip span {
          color: #f5b942;
          border-color: rgba(245, 185, 66, 0.35);
          background: rgba(245, 185, 66, 0.08);
        }
        .cb-seat-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 10px;
        }
        .cb-row-label {
          width: 24px;
          text-align: center;
          font-size: 11px;
          font-weight: 800;
          color: #64748b;
        }
        .cb-row-wing {
          display: flex;
          gap: 7px;
        }
        .cb-aisle-gap {
          width: 28px;
          flex-shrink: 0;
        }

        /* Sculpted Cinema Seat */
        .cb-seat {
          position: relative;
          width: 34px;
          height: 32px;
          border: 1.5px solid #334155;
          background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
          border-radius: 9px 9px 6px 6px;
          color: #cbd5e1;
          font-size: 10px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 3px;
          transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease, border-color 0.18s ease;
          cursor: pointer;
        }
        .cb-seat-head {
          position: absolute;
          top: -4px;
          left: 5px;
          right: 5px;
          height: 6px;
          border-radius: 4px 4px 2px 2px;
          background: inherit;
          border: 1.5px solid inherit;
          border-bottom: none;
          pointer-events: none;
        }
        .cb-seat-arm {
          position: absolute;
          bottom: 2px;
          width: 4px;
          height: 15px;
          border-radius: 3px;
          background: rgba(255,255,255,0.12);
          pointer-events: none;
        }
        .cb-seat-arm.left { left: -3px; }
        .cb-seat-arm.right { right: -3px; }

        .cb-seat.vip.available {
          border-color: rgba(245, 185, 66, 0.55);
          background: linear-gradient(180deg, #3c2f14 0%, #1e170a 100%);
          color: #fde68a;
        }
        .cb-seat.available:hover {
          transform: translateY(-4px) scale(1.08);
          border-color: #38bdf8;
          color: #fff;
          box-shadow: 0 8px 18px rgba(56, 189, 248, 0.28);
        }
        .cb-seat.selected {
          background: linear-gradient(180deg, #10b981 0%, #059669 100%) !important;
          border-color: #6ee7b7 !important;
          color: #fff !important;
          box-shadow: 0 0 16px rgba(16, 185, 129, 0.55);
          transform: translateY(-3px);
        }
        .cb-seat.booked {
          background: #171a23 !important;
          border-color: #252a38 !important;
          color: #475569 !important;
          cursor: pointer;
          opacity: 0.55;
        }
        .cb-seat.booked::after {
          content: "";
          position: absolute;
          width: 70%;
          height: 1.5px;
          background: #475569;
          transform: rotate(-35deg);
        }
        .cb-seat.previewing {
          outline: 2px solid #38bdf8;
          outline-offset: 2px;
        }

        /* Legend */
        .cb-legend {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 18px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .cb-legend-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
        }
        .cb-swatch {
          width: 16px;
          height: 14px;
          border-radius: 5px 5px 3px 3px;
          display: inline-block;
        }
        .cb-swatch.available { background: #1e293b; border: 1.5px solid #475569; }
        .cb-swatch.vip { background: #3c2f14; border: 1.5px solid #f5b942; }
        .cb-swatch.selected { background: #10b981; border: 1.5px solid #6ee7b7; }
        .cb-swatch.booked { background: #171a23; border: 1.5px solid #2d3345; opacity: 0.6; }
        .cb-swatch.preview { background: transparent; border: 2px solid #38bdf8; }

        /* 3D View From Seat Camera */
        .cb-view-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 10px #38bdf8;
        }
        .cb-tier-mini {
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          padding: 3px 8px;
          border-radius: 999px;
          background: rgba(255,255,255,0.08);
          color: #cbd5e1;
        }
        .cb-tier-mini.vip {
          background: rgba(245, 185, 66, 0.16);
          color: #f5b942;
        }
        .cb-icon-btn {
          width: 30px;
          height: 30px;
          border-radius: 10px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          color: #e2e8f0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .cb-icon-btn:hover {
          background: rgba(56, 189, 248, 0.22);
          border-color: #38bdf8;
          color: #fff;
        }
        .cb-auditorium-viewport {
          position: relative;
          height: 220px;
          border-radius: 16px;
          overflow: hidden;
          background: radial-gradient(ellipse at 50% 45%, #161b29 0%, #05060a 85%);
          border: 1px solid rgba(255,255,255,0.12);
          perspective: 620px;
          box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.85);
        }
        .cb-auditorium-viewport.expanded {
          height: min(56vh, 460px);
          perspective: 820px;
        }
        .cb-auditorium-ceiling {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 24%;
          background: linear-gradient(180deg, rgba(0,0,0,0.85) 0%, transparent 100%);
          z-index: 3;
          pointer-events: none;
        }
        .cb-wall {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 14%;
          z-index: 2;
          pointer-events: none;
        }
        .cb-wall-left {
          left: 0;
          background: linear-gradient(90deg, rgba(4,5,8,0.95) 0%, rgba(18,22,34,0.45) 70%, transparent 100%);
        }
        .cb-wall-right {
          right: 0;
          background: linear-gradient(270deg, rgba(4,5,8,0.95) 0%, rgba(18,22,34,0.45) 70%, transparent 100%);
        }
        .cb-screen-ambient {
          position: absolute;
          inset: -20%;
          background-size: cover;
          background-position: center;
          filter: blur(42px) saturate(1.4) brightness(0.45);
          opacity: 0.65;
          transition: opacity 0.3s ease;
        }
        .cb-screen-perspective-plane {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-bottom: 18px;
          perspective: 540px;
          z-index: 2;
        }
        .cb-virtual-screen {
          position: relative;
          width: 72%;
          aspect-ratio: 16 / 9;
          border-radius: 6px;
          overflow: hidden;
          border: 2px solid rgba(255,255,255,0.22);
          box-shadow: 0 0 42px rgba(255, 255, 255, 0.22), 0 18px 40px rgba(0, 0, 0, 0.75);
          transform-style: preserve-3d;
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
          background: #0b0d13;
        }
        .cb-virtual-screen-img {
          position: relative;
          z-index: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .cb-virtual-screen-video {
          position: absolute;
          inset: 0;
          z-index: 1;
          width: 100%;
          height: 100%;
          border: 0;
          pointer-events: none;
          transform: scale(1.22);
          transform-origin: center;
          background: transparent;
        }
        .cb-live-trailer-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 5;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(8, 9, 13, 0.72);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(229, 9, 20, 0.45);
          color: #fecaca;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
          padding: 4px 9px;
          border-radius: 999px;
        }
        .cb-virtual-screen-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          color: #fff;
          font-weight: 900;
          letter-spacing: 2px;
        }
        .cb-virtual-screen-sheen {
          position: absolute;
          inset: 0;
          z-index: 2;
          background: linear-gradient(125deg, rgba(255,255,255,0.14) 0%, transparent 45%, rgba(0,0,0,0.18) 100%);
          pointer-events: none;
        }
        .cb-virtual-screen-vignette {
          position: absolute;
          inset: 0;
          z-index: 2;
          box-shadow: inset 0 0 28px rgba(0,0,0,0.55);
          pointer-events: none;
        }
        .cb-foreground-rows {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 60px;
          z-index: 4;
          pointer-events: none;
          overflow: hidden;
        }
        .cb-fg-row {
          position: absolute;
          left: -6%;
          right: -6%;
          display: flex;
          justify-content: center;
          gap: 8px;
          transition: transform 0.28s ease;
        }
        .cb-fg-seat {
          width: 28px;
          height: 22px;
          background: linear-gradient(180deg, #131620 0%, #05060a 100%);
          border-top: 1px solid rgba(255,255,255,0.14);
          border-radius: 8px 8px 2px 2px;
          box-shadow: 0 -4px 12px rgba(0,0,0,0.65);
        }
        .cb-camera-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 5;
          background: rgba(8, 9, 13, 0.72);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #e0f2fe;
          font-size: 10px;
          font-weight: 800;
          padding: 4px 10px;
          border-radius: 999px;
        }
        .cb-view-metrics {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .cb-metric-box {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 8px 10px;
          text-align: center;
        }
        .cb-metric-box small {
          display: block;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: #8b96ad;
        }
        .cb-metric-box strong {
          font-size: 12px;
          font-weight: 800;
          color: #f8fafc;
        }

        /* Summary Card */
        .cb-summary-header {
          background: linear-gradient(135deg, #e50914 0%, #9b050c 100%);
          color: #fff;
          font-family: var(--cb-font-display);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
          padding: 14px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .cb-seat-count-pill {
          background: rgba(0, 0, 0, 0.28);
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11px;
          letter-spacing: 0.5px;
        }
        .cb-selected-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(16, 185, 129, 0.16);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: #6ee7b7;
          font-size: 12px;
          font-weight: 800;
          padding: 5px 10px;
          border-radius: 10px;
        }
        .cb-selected-chip button {
          border: none;
          background: transparent;
          color: inherit;
          font-size: 15px;
          line-height: 1;
          padding: 0;
          margin-left: 2px;
          cursor: pointer;
        }
        .cb-price-box {
          border-top: 1px dashed rgba(255,255,255,0.12);
        }
        .cb-total-price {
          font-family: var(--cb-font-display);
          font-size: 2rem;
          font-weight: 900;
          color: #fff;
          line-height: 1;
        }

        /* Expanded Modal */
        .cb-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(4, 5, 8, 0.85);
          backdrop-filter: blur(12px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .cb-modal-card {
          width: 100%;
          max-width: 900px;
        }
      `}</style>
    </div>
  );
};

export default Booking;
