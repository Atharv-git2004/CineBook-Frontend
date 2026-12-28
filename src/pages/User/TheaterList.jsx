import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api";

const TheaterList = () => {
  const [theaters, setTheaters] = useState([]);
  const [searchCity, setSearchCity] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTheaters = async () => {
      try {
        const { data } = await API.get("/theaters");
        setTheaters(data);
      } catch (error) {
        console.error("Error fetching theaters", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTheaters();
    window.scrollTo(0, 0);
  }, []);

  const filteredTheaters = theaters.filter(
    (t) =>
      t.city?.toLowerCase().includes(searchCity.toLowerCase()) ||
      t.name?.toLowerCase().includes(searchCity.toLowerCase())
  );

  if (loading) {
    return (
      <div className="cb-page d-flex flex-column justify-content-center align-items-center">
        <div className="spinner-border text-danger mb-3" style={{ width: "3rem", height: "3rem" }}></div>
        <span className="small fw-bold text-uppercase text-muted" style={{ letterSpacing: "2px" }}>
          Finding Cinemas...
        </span>
      </div>
    );
  }

  return (
    <div className="cb-page py-5">
      <div className="container-fluid container-xxl px-3 px-lg-4">
        {/* Header & Search */}
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "680px" }}>
          <div className="cb-section-eyebrow">Verified Multiplexes</div>
          <h1 className="cb-theater-hero-title mb-2">
            Cinemas <span style={{ color: "#ff2530" }}>Near You</span>
          </h1>
          <p className="text-muted mb-4">
            Discover Dolby Atmos, IMAX, and 4K Laser auditoriums with real-time showtimes.
          </p>

          <div className="cb-theater-search mx-auto">
            <i className="bi bi-search text-danger"></i>
            <input
              type="text"
              placeholder="Search by city or theater name..."
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
            />
            {searchCity && (
              <button type="button" className="cb-clear-circle" onClick={() => setSearchCity("")}>
                <i className="bi bi-x"></i>
              </button>
            )}
          </div>
        </div>

        {/* Theater Grid */}
        {filteredTheaters.length > 0 ? (
          <div className="row g-4">
            {filteredTheaters.map((theater) => (
              <div key={theater._id} className="col-12 col-md-6 col-xl-4">
                <div
                  className="cb-card cb-theater-card h-100 p-4 d-flex flex-column justify-content-between"
                  onClick={() => navigate(`/theater/${theater._id}`)}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="cb-theater-badge-icon">
                        <i className="bi bi-building-check"></i>
                      </div>
                      <span className="cb-pill cb-pill-gold py-1 px-3">
                        <i className="bi bi-star-fill"></i>
                        {theater.averageRating > 0 ? theater.averageRating.toFixed(1) : "NEW"}
                        {theater.numReviews > 0 && <span className="opacity-75">({theater.numReviews})</span>}
                      </span>
                    </div>

                    <h4 className="fw-black text-white mb-1 text-truncate">{theater.name}</h4>
                    <p className="small mb-4" style={{ color: "#94a3b8" }}>
                      <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                      {theater.location}, {theater.city}
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {(theater.amenities?.length ? theater.amenities : ["4K Laser", "Dolby Atmos", "M-Ticket"]).map(
                        (item, index) => (
                          <span key={index} className="cb-amenity-pill">
                            {item}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="pt-3 mt-2 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                    <span className="small fw-bold text-success">
                      <i className="bi bi-patch-check-fill me-1"></i>Verified Hall
                    </span>
                    <button type="button" className="cb-btn-primary py-2 px-4 small">
                      View Shows
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="cb-card p-5 text-center mx-auto" style={{ maxWidth: "520px" }}>
            <i className="bi bi-search-heart display-2 text-muted opacity-25 d-block mb-3"></i>
            <h4 className="text-white fw-black">No Cinemas Found</h4>
            <p className="text-muted small">Try searching for a different city or theater name.</p>
            <button className="cb-btn-ghost py-2 px-4" onClick={() => setSearchCity("")}>
              Reset Search
            </button>
          </div>
        )}
      </div>

      <style>{`
        .cb-theater-hero-title {
          font-family: var(--cb-font-display);
          font-size: clamp(2rem, 4vw, 3.2rem);
          font-weight: 900;
          letter-spacing: -1px;
          color: #fff;
        }
        .cb-theater-search {
          max-width: 560px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 999px;
          padding: 12px 20px;
          transition: all 0.25s ease;
        }
        .cb-theater-search:focus-within {
          border-color: rgba(229,9,20,0.65);
          box-shadow: 0 0 0 4px rgba(229,9,20,0.15);
        }
        .cb-theater-search input {
          background: transparent;
          border: none;
          outline: none;
          color: #fff;
          width: 100%;
          font-size: 14.5px;
        }
        .cb-theater-search input::placeholder {
          color: #8b96ad;
        }
        .cb-clear-circle {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: none;
          background: rgba(255,255,255,0.1);
          color: #fff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cb-theater-card {
          cursor: pointer;
          transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.28s ease;
        }
        .cb-theater-card:hover {
          transform: translateY(-6px);
          border-color: rgba(229, 9, 20, 0.5);
        }
        .cb-theater-badge-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: rgba(229, 9, 20, 0.14);
          border: 1px solid rgba(229, 9, 20, 0.3);
          color: #ff4750;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.3rem;
        }
        .cb-amenity-pill {
          font-size: 10.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #cbd5e1;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 4px 10px;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default TheaterList;
