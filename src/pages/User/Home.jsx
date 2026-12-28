import { useState, useEffect } from "react";
import API from "../../api";
import { Link } from "react-router-dom";
import { Carousel } from "react-bootstrap";

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [loading, setLoading] = useState(true);

  const genres = ["All", "Action", "Drama", "Comedy", "Thriller", "Horror", "Sci-Fi", "Romance"];
  const languages = ["All", "Malayalam", "English", "Tamil", "Telugu", "Hindi", "Korean"];
  const BASE_URL = API.defaults.baseURL?.replace(/\/api\/?$/, "") || "http://localhost:5000";

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await API.get("/movies");
        const movieData = response.data.success !== undefined ? response.data.data : response.data;
        setMovies(Array.isArray(movieData) ? movieData : []);
      } catch (error) {
        console.error("Error fetching movies:", error);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/1200x600?text=No+Image+Available";
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const filteredMovies = movies.filter((movie) => {
    const title = movie.title || "";
    const movieGenres = Array.isArray(movie.genre) ? movie.genre : movie.genre ? movie.genre.split(",") : [];
    const matchesSearch = title.toLowerCase().includes(search.toLowerCase());
    const matchesGenre =
      selectedGenre === "All" || movieGenres.some((g) => g?.trim().toLowerCase() === selectedGenre.toLowerCase());
    const matchesLang =
      selectedLanguage === "All" || (movie.language || "").toLowerCase() === selectedLanguage.toLowerCase();
    return matchesSearch && matchesGenre && matchesLang;
  });

  const featuredMovies = filteredMovies.filter((movie) => movie.isFeatured === true);
  const nowShowingMovies = filteredMovies.filter((movie) => movie.isUpcoming !== true);
  const comingSoonMovies = filteredMovies.filter((movie) => movie.isUpcoming === true);

  return (
    <div className="cb-home">
      {/* HERO CAROUSEL */}
      <section className="cb-hero-section">
        <Carousel fade indicators={true} controls={featuredMovies.length > 1} interval={5500} pause="hover">
          {featuredMovies.length > 0 ? (
            featuredMovies.map((movie) => (
              <Carousel.Item key={movie._id}>
                <div className="cb-hero-slide">
                  <img
                    className="cb-hero-img"
                    src={getImageUrl(movie.bannerUrl || movie.posterUrl)}
                    alt={movie.title}
                  />
                  <div className="cb-hero-overlay"></div>
                  <div className="cb-hero-overlay-bottom"></div>

                  <div className="cb-hero-content">
                    <div className="container-fluid container-xxl px-3 px-lg-4">
                      <div className="col-12 col-md-9 col-lg-7 cb-animate-up">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                          <span className="cb-pill cb-pill-accent">
                            <span className="cb-live-dot" style={{ background: "#ff2530", boxShadow: "0 0 10px #ff2530" }}></span>
                            TRENDING NOW
                          </span>
                          <span className="cb-pill cb-pill-gold">
                            <i className="bi bi-star-fill"></i>
                            {Number(movie.rating || 0).toFixed(1)} / 10
                          </span>
                          <span className="cb-pill">{movie.language}</span>
                        </div>

                        <h1 className="cb-hero-title">{movie.title}</h1>

                        <p className="cb-hero-desc d-none d-md-block">
                          {movie.description ? `${movie.description.substring(0, 180)}${movie.description.length > 180 ? "..." : ""}` : "Experience this blockbuster in stunning 4K laser projection and Dolby Atmos sound."}
                        </p>

                        <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                          <Link to={`/movie/${movie._id}`} className="cb-btn-primary">
                            <i className="bi bi-ticket-perforated-fill"></i>
                            BOOK TICKETS
                          </Link>
                          <Link to={`/movie/${movie._id}#trailer`} className="cb-btn-ghost">
                            <i className="bi bi-play-circle-fill"></i>
                            WATCH TRAILER
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Carousel.Item>
            ))
          ) : (
            <Carousel.Item>
              <div className="cb-hero-slide cb-hero-placeholder">
                <div className="text-center">
                  <i className="bi bi-film display-1 text-danger opacity-50"></i>
                  <p className="mt-3 text-muted fw-semibold">Discover Movies &amp; Book Seats Instantly</p>
                </div>
              </div>
            </Carousel.Item>
          )}
        </Carousel>
      </section>

      {/* FEATURE HIGHLIGHTS STRIP */}
      <section className="container-fluid container-xxl px-3 px-lg-4 cb-highlights-wrap">
        <div className="cb-highlights cb-glass">
          <div className="cb-highlight-item">
            <i className="bi bi-camera-video text-danger"></i>
            <div>
              <strong>{nowShowingMovies.length} Now Showing</strong>
              <span>Blockbusters &amp; indie gems</span>
            </div>
          </div>
          <div className="cb-highlight-divider"></div>
          <div className="cb-highlight-item">
            <i className="bi bi-eye text-info"></i>
            <div>
              <strong>3D Seat View Preview</strong>
              <span>See the screen before you book</span>
            </div>
          </div>
          <div className="cb-highlight-divider"></div>
          <div className="cb-highlight-item">
            <i className="bi bi-qr-code-scan text-warning"></i>
            <div>
              <strong>Instant QR Tickets</strong>
              <span>Skip the box office queue</span>
            </div>
          </div>
          <div className="cb-highlight-divider"></div>
          <div className="cb-highlight-item">
            <i className="bi bi-soundwave text-success"></i>
            <div>
              <strong>Dolby Atmos &amp; IMAX</strong>
              <span>Premium cinema screens</span>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH & GENRE FILTER BAR */}
      <nav className="cb-filter-bar sticky-top">
        <div className="container-fluid container-xxl px-3 px-lg-4 py-3">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-lg-3">
              <div className="cb-search-box">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button type="button" className="cb-clear-btn" onClick={() => setSearch("")} aria-label="Clear search">
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
              </div>
            </div>
            <div className="col-6 col-md-4 col-lg-2">
              <select
                className="cb-lang-select w-100"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Filter by language"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === "All" ? "All Languages" : lang}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-lg-7">
              <div className="cb-genre-scroll">
                {genres.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={`cb-genre-pill ${selectedGenre === genre ? "active" : ""}`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* MOVIE LISTINGS */}
      <main className="container-fluid container-xxl px-3 px-lg-4 py-5">
        {loading ? (
          <div className="cb-loading-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="cb-skeleton-card"></div>
            ))}
          </div>
        ) : (
          <>
            {/* Now Showing */}
            <div className="d-flex align-items-end justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <div className="cb-section-eyebrow">In Theaters Today</div>
                <h2 className="cb-section-title">Now Showing</h2>
              </div>
              <span className="cb-pill">{nowShowingMovies.length} movies</span>
            </div>

            {nowShowingMovies.length > 0 ? (
              <div className="row g-3 g-md-4 mb-5">
                {nowShowingMovies.map((movie) => (
                  <MovieCard key={movie._id} movie={movie} getImageUrl={getImageUrl} />
                ))}
              </div>
            ) : (
              <div className="cb-empty-state mb-5">
                <i className="bi bi-film fs-1 text-muted mb-2 d-block"></i>
                <p className="mb-0 text-muted">No movies match your search or genre filter.</p>
              </div>
            )}

            {/* Coming Soon */}
            <div className="d-flex align-items-end justify-content-between mt-5 mb-4 flex-wrap gap-2">
              <div>
                <div className="cb-section-eyebrow" style={{ color: "#f5b942" }}>Upcoming Premieres</div>
                <h2 className="cb-section-title">Coming Soon</h2>
              </div>
              <span className="cb-pill cb-pill-gold">{comingSoonMovies.length} upcoming</span>
            </div>

            {comingSoonMovies.length > 0 ? (
              <div className="row g-3 g-md-4">
                {comingSoonMovies.map((movie) => (
                  <MovieCard key={movie._id} movie={movie} getImageUrl={getImageUrl} isUpcoming={true} />
                ))}
              </div>
            ) : (
              <div className="cb-empty-state">
                <i className="bi bi-calendar-event fs-1 text-muted mb-2 d-block"></i>
                <p className="mb-0 text-muted">Check back soon for new upcoming releases.</p>
              </div>
            )}
          </>
        )}
      </main>

      <style>{`
        .cb-home {
          background: var(--cb-bg);
          min-height: 100vh;
          overflow-x: clip;
        }
        .cb-hero-section {
          position: relative;
        }
        .cb-hero-slide {
          height: clamp(460px, 70vh, 660px);
          position: relative;
          overflow: hidden;
          background: #05060a;
        }
        .cb-hero-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at center, rgba(229,9,20,0.18), #08090d 70%);
        }
        .cb-hero-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          transform: scale(1.03);
          filter: saturate(1.08);
        }
        .cb-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(8,9,13,0.96) 0%, rgba(8,9,13,0.72) 45%, rgba(8,9,13,0.18) 100%);
        }
        .cb-hero-overlay-bottom {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(8,9,13,0.2) 0%, transparent 45%, var(--cb-bg) 100%);
        }
        .cb-hero-content {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          z-index: 5;
          padding-bottom: 40px;
        }
        .cb-hero-title {
          font-family: var(--cb-font-display);
          font-size: clamp(2.2rem, 5.2vw, 4.4rem);
          font-weight: 900;
          line-height: 1.02;
          letter-spacing: -1.5px;
          color: #fff;
          margin: 0 0 16px;
          text-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
        }
        .cb-hero-desc {
          color: #d1d9e8;
          font-size: 1.02rem;
          line-height: 1.65;
          max-width: 560px;
          margin: 0;
        }
        .cb-hero-section .carousel-indicators {
          bottom: 42px;
          z-index: 6;
        }
        .cb-hero-section .carousel-indicators [data-bs-target] {
          width: 24px;
          height: 4px;
          border-radius: 999px;
          border: none;
          background: rgba(255,255,255,0.4);
          transition: all 0.25s ease;
        }
        .cb-hero-section .carousel-indicators .active {
          width: 42px;
          background: #ff1e29;
        }

        /* Highlights Strip */
        .cb-highlights-wrap {
          margin-top: -34px;
          position: relative;
          z-index: 10;
          margin-bottom: 18px;
        }
        .cb-highlights {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          border-radius: 22px;
          padding: 18px 24px;
          gap: 16px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        }
        .cb-highlight-item {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .cb-highlight-item i {
          font-size: 1.6rem;
          width: 44px;
          height: 44px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cb-highlight-item strong {
          display: block;
          font-size: 14px;
          font-weight: 800;
          color: #f8fafc;
        }
        .cb-highlight-item span {
          display: block;
          font-size: 12px;
          color: #8b96ad;
        }
        .cb-highlight-divider {
          display: none;
        }

        /* Filter Bar */
        .cb-filter-bar {
          top: 68px;
          z-index: 100;
          background: rgba(8, 9, 13, 0.85);
          backdrop-filter: blur(18px);
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }
        .cb-search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 999px;
          padding: 9px 18px;
          color: #94a3b8;
          transition: all 0.22s ease;
        }
        .cb-search-box:focus-within {
          border-color: rgba(229, 9, 20, 0.65);
          background: rgba(255, 255, 255, 0.09);
          box-shadow: 0 0 0 4px rgba(229, 9, 20, 0.14);
        }
        .cb-search-box input {
          border: none;
          background: transparent;
          color: #f8fafc;
          width: 100%;
          outline: none;
          font-size: 14px;
        }
        .cb-search-box input::placeholder {
          color: #8b96ad;
        }
        .cb-lang-select {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          padding: 9px 16px;
          color: #f8fafc;
          font-size: 13px;
          font-weight: 700;
          outline: none;
          cursor: pointer;
        }
        .cb-lang-select option {
          background: #131620;
          color: #f8fafc;
        }
        .cb-clear-btn {
          border: none;
          background: rgba(255,255,255,0.1);
          color: #cbd5e1;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          font-size: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cb-genre-scroll {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 2px;
          scrollbar-width: none;
        }
        .cb-genre-scroll::-webkit-scrollbar {
          display: none;
        }
        .cb-genre-pill {
          white-space: nowrap;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: #cbd5e1;
          padding: 8px 18px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .cb-genre-pill:hover {
          background: rgba(255, 255, 255, 0.12);
          color: #fff;
        }
        .cb-genre-pill.active {
          background: linear-gradient(135deg, #ff1e29 0%, #c80812 100%);
          border-color: transparent;
          color: #fff;
          box-shadow: 0 6px 20px rgba(229, 9, 20, 0.35);
        }

        /* Skeleton Loading */
        .cb-loading-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 24px;
        }
        .cb-skeleton-card {
          aspect-ratio: 2 / 3;
          border-radius: 20px;
          background: linear-gradient(110deg, #12151f 25%, #1c2131 50%, #12151f 75%);
          background-size: 200% 100%;
          animation: cbShimmer 1.3s linear infinite;
        }
        @keyframes cbShimmer {
          to { background-position-x: -200%; }
        }
        .cb-empty-state {
          background: var(--cb-surface);
          border: 1px dashed rgba(255,255,255,0.14);
          border-radius: 22px;
          padding: 48px 24px;
          text-align: center;
        }

        @media (max-width: 991px) {
          .cb-highlights {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            padding: 16px;
          }
          .cb-filter-bar {
            top: 62px;
          }
        }
        @media (max-width: 576px) {
          .cb-highlights {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const MovieCard = ({ movie, getImageUrl, isUpcoming }) => {
  const displayGenre = Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(" • ") : movie.genre;

  return (
    <div className="col-6 col-md-4 col-lg-3">
      <Link to={`/movie/${movie._id}`} className="cb-movie-card text-decoration-none d-flex flex-column h-100">
        <div className="cb-poster-wrap">
          <img src={getImageUrl(movie.posterUrl)} className="cb-poster-img" alt={movie.title} loading="lazy" />
          <div className="cb-poster-shade"></div>

          <div className="cb-rating-chip">
            <i className="bi bi-star-fill text-warning"></i>
            {Number(movie.rating || 0).toFixed(1)}
          </div>

          {isUpcoming && <span className="cb-upcoming-tag">COMING SOON</span>}

          <div className="cb-poster-hover">
            <span className="cb-hover-cta">
              <i className={`bi ${isUpcoming ? "bi-play-circle-fill" : "bi-ticket-perforated-fill"} me-2`}></i>
              {isUpcoming ? "View Details" : "Book Seats"}
            </span>
          </div>
        </div>

        <div className="cb-movie-body">
          <h5 className="cb-movie-title text-truncate">{movie.title}</h5>
          <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
            <span className="cb-lang-tag">{movie.language}</span>
            <span className="cb-genre-meta text-truncate">{displayGenre}</span>
          </div>
        </div>
      </Link>

      <style>{`
        .cb-movie-card {
          background: var(--cb-surface);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 20px;
          overflow: hidden;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .cb-movie-card:hover {
          transform: translateY(-8px);
          border-color: rgba(229, 9, 20, 0.45);
          box-shadow: 0 22px 44px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(229, 9, 20, 0.15);
        }
        .cb-poster-wrap {
          position: relative;
          aspect-ratio: 2 / 3;
          overflow: hidden;
          background: #141722;
        }
        .cb-poster-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .cb-movie-card:hover .cb-poster-img {
          transform: scale(1.06);
        }
        .cb-poster-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 55%, rgba(8,9,13,0.92) 100%);
          pointer-events: none;
        }
        .cb-rating-chip {
          position: absolute;
          top: 12px;
          right: 12px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: rgba(8, 9, 13, 0.78);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #fff;
          font-size: 12px;
          font-weight: 800;
          padding: 5px 10px;
          border-radius: 10px;
        }
        .cb-upcoming-tag {
          position: absolute;
          top: 12px;
          left: 12px;
          background: linear-gradient(135deg, #f5b942 0%, #d99116 100%);
          color: #0b0d13;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.8px;
          padding: 5px 10px;
          border-radius: 8px;
        }
        .cb-poster-hover {
          position: absolute;
          inset: 0;
          background: rgba(8, 9, 13, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .cb-movie-card:hover .cb-poster-hover {
          opacity: 1;
        }
        .cb-hover-cta {
          background: linear-gradient(135deg, #ff1e29 0%, #c80812 100%);
          color: #fff;
          font-family: var(--cb-font-display);
          font-size: 13px;
          font-weight: 800;
          padding: 10px 20px;
          border-radius: 999px;
          box-shadow: 0 10px 26px rgba(229, 9, 20, 0.5);
          transform: translateY(8px);
          transition: transform 0.25s ease;
        }
        .cb-movie-card:hover .cb-hover-cta {
          transform: translateY(0);
        }
        .cb-movie-body {
          padding: 14px 16px 16px;
        }
        .cb-movie-title {
          font-family: var(--cb-font-display);
          font-size: 15.5px;
          font-weight: 800;
          color: #f8fafc;
          margin: 0;
          letter-spacing: -0.2px;
        }
        .cb-lang-tag {
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: #ff6b72;
          background: rgba(229, 9, 20, 0.14);
          border: 1px solid rgba(229, 9, 20, 0.28);
          padding: 2px 8px;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .cb-genre-meta {
          font-size: 12px;
          color: #8b96ad;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default Home;
