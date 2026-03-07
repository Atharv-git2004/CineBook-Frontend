import { useState, useEffect } from 'react';
import API from '../../api';
import { Link } from 'react-router-dom';
import { Carousel } from 'react-bootstrap'; 

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [loading, setLoading] = useState(true);

  const genres = ["All", "Action", "Drama", "Comedy", "Thriller", "Horror", "Sci-Fi", "Romance"];
  const BASE_URL = "http://localhost:5000";

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await API.get('/movies');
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
    if (path.startsWith('http')) return path;
    return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const filteredMovies = movies.filter(movie => {
    const title = movie.title || "";
    const movieGenres = Array.isArray(movie.genre) ? movie.genre : (movie.genre ? movie.genre.split(',') : []);
    const matchesSearch = title.toLowerCase().includes(search.toLowerCase());
    const matchesGenre = selectedGenre === "All" || 
      movieGenres.some(g => g?.trim().toLowerCase() === selectedGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  const featuredMovies = filteredMovies.filter(movie => movie.isFeatured === true);
  const nowShowingMovies = filteredMovies.filter(movie => movie.isUpcoming !== true);
  const comingSoonMovies = filteredMovies.filter(movie => movie.isUpcoming === true);

  return (
    <div className="universal-home-container bg-white">
      
      {/* HERO SECTION */}
      <section className="carousel-outer-container shadow-lg">
        <Carousel fade indicators={true} interval={5000} pause={false}>
          {featuredMovies.length > 0 ? (
            featuredMovies.map((movie) => (
              <Carousel.Item key={movie._id}>
                <div className="hero-slide">
                  <img
                    className="hero-image"
                    src={getImageUrl(movie.bannerUrl || movie.posterUrl)}
                    alt={movie.title}
                  />
                  <div className="hero-gradient-overlay"></div>
                  <div className="hero-content-wrapper">
                    <div className="container-fluid container-xxl">
                      <div className="col-12 col-md-8 col-lg-6 text-start animate-fade-up">
                        <span className="featured-badge">TRENDING NOW</span>
                        <h1 className="hero-title">{movie.title}</h1>
                        <p className="hero-description d-none d-md-block">
                          {movie.description?.substring(0, 180)}...
                        </p>
                        <Link to={`/movie/${movie._id}`} className="btn-hero-cta">
                          GET TICKETS
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </Carousel.Item>
            ))
          ) : (
            <Carousel.Item>
               <div className="hero-slide-placeholder">
                  <i className="bi bi-film display-1 opacity-25"></i>
               </div>
            </Carousel.Item>
          )}
        </Carousel>
      </section>

      {/* FILTER & SEARCH BAR */}
      <nav className="filter-navigation-bar sticky-top shadow-sm">
        <div className="container-fluid container-xxl py-3">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-lg-4">
               <div className="search-box">
                  <i className="bi bi-search text-muted"></i>
                  <input 
                    type="text" 
                    className="form-control-custom" 
                    placeholder="Search for movies..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
               </div>
            </div>
            <div className="col-12 col-lg-8">
               <div className="genre-scroll-container">
                  {genres.map(genre => (
                    <button 
                      key={genre}
                      onClick={() => setSelectedGenre(genre)}
                      className={`genre-pill ${selectedGenre === genre ? 'active' : ''}`}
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
      <main className="container-fluid container-xxl py-5">
        {loading ? (
          <div className="loader-container">
            <div className="spinner-border text-danger" role="status"></div>
            <p className="mt-3 fw-bold">SYNCING WITH THEATERS...</p>
          </div>
        ) : (
          <>
            <div className="section-header mb-4">
              <h2 className="section-heading">Now Showing</h2>
              <div className="heading-line"></div>
            </div>
            {/* Grid sizing: col-lg-4 (3 per row), col-xl-3 (4 per row) for larger cards */}
            <div className="row g-4 g-md-5 mb-5">
              {nowShowingMovies.length > 0 ? (
                nowShowingMovies.map((movie) => <MovieCard key={movie._id} movie={movie} getImageUrl={getImageUrl} />)
              ) : (
                <div className="empty-state">No movies found in this category.</div>
              )}
            </div>

            <div className="section-header mt-5 mb-4">
              <h2 className="section-heading">Coming Soon</h2>
              <div className="heading-line line-warning"></div>
            </div>
            <div className="row g-4 g-md-5">
              {comingSoonMovies.length > 0 ? (
                comingSoonMovies.map((movie) => <MovieCard key={movie._id} movie={movie} getImageUrl={getImageUrl} isUpcoming={true} />)
              ) : (
                <div className="empty-state">Check back later for new releases!</div>
              )}
            </div>
          </>
        )}
      </main>

      <style>{`
        .universal-home-container { overflow-x: hidden; }
        .carousel-outer-container { height: 60vh; min-height: 450px; border-radius: 0 0 40px 40px; overflow: hidden; }
        .hero-slide { height: 60vh; min-height: 450px; position: relative; }
        .hero-image { width: 100%; height: 100%; object-fit: cover; object-position: top; }
        .hero-gradient-overlay { position: absolute; inset: 0; background: linear-gradient(75deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 60%, transparent 100%); }
        .hero-content-wrapper { position: absolute; inset: 0; display: flex; align-items: center; z-index: 10; color: white; padding: 0 5%; }
        .hero-title { font-size: calc(2.5rem + 1.5vw); font-weight: 900; text-transform: uppercase; line-height: 1; margin: 15px 0; }
        .btn-hero-cta { background: white; color: black; padding: 15px 45px; border-radius: 50px; font-weight: 800; text-decoration: none; transition: 0.3s; }
        .btn-hero-cta:hover { background: #dc3545; color: white; transform: scale(1.05); }

        .filter-navigation-bar { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); z-index: 1000; top: 0; }
        .search-box { background: #f1f5f9; border-radius: 50px; padding: 5px 20px; display: flex; align-items: center; }
        .form-control-custom { border: none; background: transparent; width: 100%; padding: 10px; outline: none; }
        .genre-pill { border: none; background: #f1f5f9; color: #64748b; padding: 10px 25px; border-radius: 50px; font-weight: 700; font-size: 13px; margin-right: 10px; transition: 0.3s; }
        .genre-pill.active { background: #dc3545; color: white; }

        .section-heading { font-weight: 900; text-transform: uppercase; color: #0f172a; font-size: 1.8rem; }
        .heading-line { height: 5px; width: 80px; background: #dc3545; border-radius: 10px; }
        .line-warning { background: #f59e0b; }
      `}</style>
    </div>
  );
};

const MovieCard = ({ movie, getImageUrl, isUpcoming }) => {
  const displayGenre = Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(' / ') : movie.genre;

  return (
    <div className="col-6 col-md-4 col-lg-4 col-xl-3">
      <div className="movie-card-fluid">
        <Link to={`/movie/${movie._id}`} className="text-decoration-none">
          <div className="poster-container shadow-lg">
            <img src={getImageUrl(movie.posterUrl)} className="poster-image" alt={movie.title} />
            <div className="rating-tag">
              <i className="bi bi-star-fill text-warning me-1"></i>
              {Number(movie.rating || 0).toFixed(1)}
            </div>
            {isUpcoming && <div className="upcoming-overlay">COMING SOON</div>}
          </div>
          <div className="movie-details mt-4 text-center">
            <h5 className="movie-title-text text-truncate px-2">{movie.title}</h5>
            <div className="movie-meta mb-3">
              <span className="language-badge">{movie.language}</span>
              <span className="genre-text ms-2">{displayGenre}</span>
            </div>
            <button className={`btn-card-action shadow-sm ${isUpcoming ? 'btn-upcoming' : 'btn-booking'}`}>
              {isUpcoming ? 'VIEW DETAILS' : 'BOOK TICKETS'}
            </button>
          </div>
        </Link>
      </div>

      <style>{`
        .movie-card-fluid { height: 100%; transition: 0.4s ease; margin-bottom: 20px; }
        .movie-card-fluid:hover { transform: translateY(-12px); }
        
        /* Larger card aspect ratio */
        .poster-container { 
          aspect-ratio: 2 / 3; 
          position: relative; 
          border-radius: 24px; 
          overflow: hidden; 
          background: #e2e8f0;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1) !important;
        }
        .poster-image { width: 100%; height: 100%; object-fit: cover; }
        
        .rating-tag {
          position: absolute; top: 15px; right: 15px; background: rgba(0,0,0,0.8);
          color: white; padding: 6px 12px; border-radius: 12px;
          font-weight: 800; font-size: 13px; backdrop-filter: blur(4px);
        }

        .upcoming-overlay {
          position: absolute; bottom: 0; width: 100%; background: #f59e0b;
          color: black; font-weight: 900; font-size: 11px; text-align: center; padding: 8px 0;
        }

        .movie-title-text { 
          font-weight: 800; color: #1e293b; font-size: 1.1rem; 
          letter-spacing: -0.5px;
        }
        .movie-meta { display: flex; align-items: center; justify-content: center; font-size: 13px; }
        .language-badge { background: #fee2e2; color: #dc3545; padding: 2px 10px; border-radius: 6px; font-weight: 700; text-transform: uppercase; font-size: 10px; }
        .genre-text { color: #64748b; font-weight: 500; }

        .btn-card-action {
          width: 90%; border: none; padding: 12px; border-radius: 15px; font-weight: 800; font-size: 13px; transition: 0.3s;
        }
        .btn-booking { background: #dc3545; color: white; }
        .btn-upcoming { background: white; color: #dc3545; border: 2px solid #dc3545; }
        
        .btn-card-action:hover { opacity: 0.9; transform: scale(1.05); }

        @media (max-width: 576px) {
          .movie-title-text { font-size: 16px; }
          .poster-container { border-radius: 16px; }
        }
      `}</style>
    </div>
  );
};

export default Home;