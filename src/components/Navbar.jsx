import { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Logo from "../Logo";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const firstLetter = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const firstName = user?.name ? user.name.split(" ")[0] : "Guest";
  const role = user?.role || "User";
  const profileImage = user?.profilePic;

  return (
    <nav className={`navbar navbar-expand-lg navbar-dark sticky-top cb-navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container-fluid container-xxl px-3 px-lg-4">
        {/* BRAND LOGO */}
        <Link className="navbar-brand d-flex align-items-center gap-2 text-decoration-none" to="/">
          <div className="cb-logo-wrap">
            <Logo size={38} />
          </div>
          <div className="d-flex flex-column">
            <span className="cb-brand-wordmark">
              CINE<span className="cb-brand-red">BOOK</span>
            </span>
            <span className="cb-brand-sub">CINEMA EXPERIENCE</span>
          </div>
        </Link>

        {/* MOBILE COMPACT ACTION (Full navigation lives in MobileBottomNav) */}
        <div className="d-flex d-lg-none align-items-center gap-2">
          {user ? (
            <Link to="/profile" className="btn cb-user-trigger d-flex align-items-center gap-2 py-1 px-2 text-decoration-none">
              <div className="cb-avatar overflow-hidden rounded-circle d-flex align-items-center justify-content-center" style={{ width: "30px", height: "30px" }}>
                {profileImage ? (
                  <img src={profileImage} alt="Profile" className="w-100 h-100 object-fit-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="cb-avatar-fallback d-flex align-items-center justify-content-center text-white fw-bold w-100 h-100">
                    {firstLetter}
                  </div>
                )}
              </div>
              <span className="small fw-bold text-white pe-1">{firstName}</span>
            </Link>
          ) : (
            <Link className="cb-btn-primary py-2 px-3 small" to="/login">
              Sign In
            </Link>
          )}
        </div>

        <div className="collapse navbar-collapse d-none d-lg-flex" id="navbarNav">
          {/* NAVIGATION LINKS */}
          <ul className="navbar-nav mx-auto my-3 my-lg-0 gap-lg-1 cb-nav-pill-group">
            <li className="nav-item">
              <Link className={`nav-link cb-nav-link ${isActive("/") ? "active" : ""}`} to="/">
                <i className="bi bi-film me-2"></i>Movies
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link cb-nav-link ${isActive("/theaters") ? "active" : ""}`} to="/theaters">
                <i className="bi bi-building me-2"></i>Theaters
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className={`nav-link cb-nav-link ${isActive("/my-bookings") ? "active" : ""}`} to="/my-bookings">
                  <i className="bi bi-ticket-perforated me-2"></i>My Tickets
                </Link>
              </li>
            )}
          </ul>

          {/* RIGHT SIDE: AUTH ACTIONS */}
          <div className="d-flex align-items-center gap-2 pb-3 pb-lg-0">
            {user ? (
              <div className="dropdown">
                <button
                  className="btn cb-user-trigger d-flex align-items-center gap-2"
                  type="button"
                  id="userDropdown"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <div className="position-relative">
                    <div className="cb-avatar overflow-hidden rounded-circle d-flex align-items-center justify-content-center">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Profile"
                          className="w-100 h-100 object-fit-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      {/* Show initial avatar fallback only when no profile image is available */}
                      <div
                        className="cb-avatar-fallback align-items-center justify-content-center text-white fw-bold"
                        style={{ display: profileImage ? "none" : "flex" }}
                      >
                        {firstLetter}
                      </div>
                    </div>
                    <span className="cb-online-dot"></span>
                  </div>

                  <div className="text-start pe-1 d-none d-sm-block">
                    <p className="mb-0 fw-bold text-white cb-user-name">{firstName}</p>
                    <p className="mb-0 cb-user-role">{role}</p>
                  </div>
                  <i className="bi bi-chevron-down small text-white-50"></i>
                </button>

                <ul className="dropdown-menu dropdown-menu-end cb-dropdown mt-3 p-2">
                  <li>
                    <Link className="dropdown-item cb-dropdown-item" to="/profile">
                      <i className="bi bi-person-circle me-3 text-info"></i>Account Settings
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item cb-dropdown-item" to="/my-bookings">
                      <i className="bi bi-ticket-perforated me-3 text-warning"></i>Booking History
                    </Link>
                  </li>

                  {role.toLowerCase() === "theater" && (
                    <>
                      <li><hr className="dropdown-divider border-secondary border-opacity-25" /></li>
                      <li>
                        <Link className="dropdown-item cb-dropdown-item text-info fw-semibold" to="/theater/dashboard">
                          <i className="bi bi-grid-1x2-fill me-3"></i>Theater Console
                        </Link>
                      </li>
                    </>
                  )}

                  {role.toLowerCase() === "admin" && (
                    <>
                      <li><hr className="dropdown-divider border-secondary border-opacity-25" /></li>
                      <li>
                        <Link className="dropdown-item cb-dropdown-item text-danger fw-semibold" to="/admin/dashboard">
                          <i className="bi bi-shield-check me-3"></i>Admin Console
                        </Link>
                      </li>
                    </>
                  )}

                  <li><hr className="dropdown-divider border-secondary border-opacity-25" /></li>
                  <li>
                    <button onClick={handleLogout} className="dropdown-item cb-dropdown-item text-danger fw-bold">
                      <i className="bi bi-box-arrow-right me-3"></i>Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link className="cb-btn-ghost py-2 px-4" to="/login">
                  Sign In
                </Link>
                <Link className="cb-btn-primary py-2 px-4" to="/register">
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .cb-navbar {
          padding: 14px 0;
          background: rgba(8, 9, 13, 0.72);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          transition: all 0.3s ease;
          z-index: 1030;
        }
        .cb-navbar.scrolled {
          padding: 10px 0;
          background: rgba(8, 9, 13, 0.92);
          border-bottom-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
        }
        .cb-logo-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 4px 14px rgba(229, 9, 20, 0.35));
        }
        .cb-brand-wordmark {
          font-family: var(--cb-font-display);
          font-size: 1.35rem;
          font-weight: 900;
          letter-spacing: -0.6px;
          color: #fff;
          line-height: 1;
        }
        .cb-brand-red {
          color: #ff2530;
        }
        .cb-brand-sub {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
          color: #8b96ad;
          margin-top: 2px;
        }
        .cb-nav-pill-group {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 999px;
          padding: 4px;
        }
        .cb-nav-link {
          color: #b4bfd2 !important;
          font-weight: 600;
          font-size: 13.5px;
          padding: 8px 20px !important;
          border-radius: 999px;
          transition: all 0.22s ease;
        }
        .cb-nav-link:hover {
          color: #fff !important;
          background: rgba(255, 255, 255, 0.08);
        }
        .cb-nav-link.active {
          color: #fff !important;
          background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
          box-shadow: 0 6px 18px rgba(229, 9, 20, 0.35);
        }
        .cb-user-trigger {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          padding: 5px 12px 5px 6px;
          transition: all 0.2s ease;
        }
        .cb-user-trigger:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.22);
        }
        .cb-avatar {
          width: 34px;
          height: 34px;
        }
        .cb-avatar-fallback {
          width: 34px;
          height: 34px;
          font-size: 13px;
          background: linear-gradient(135deg, #ff2530 0%, #9b050c 100%);
        }
        .cb-online-dot {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 10px;
          height: 10px;
          background: #10b981;
          border: 2px solid #0b0d13;
          border-radius: 50%;
        }
        .cb-user-name {
          font-size: 13px;
          line-height: 1.15;
        }
        .cb-user-role {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.2px;
          color: #8b96ad;
          text-transform: uppercase;
        }
        .cb-dropdown {
          background: rgba(18, 21, 31, 0.98);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 18px;
          min-width: 230px;
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.65);
        }
        .cb-dropdown-item {
          color: #e2e8f0;
          border-radius: 12px;
          padding: 10px 14px;
          font-size: 13.5px;
          font-weight: 500;
          transition: background 0.18s ease, color 0.18s ease;
        }
        .cb-dropdown-item:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
        }
        @media (max-width: 991px) {
          .cb-nav-pill-group {
            border-radius: 16px;
            padding: 8px;
          }
          .cb-nav-link {
            border-radius: 12px;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
