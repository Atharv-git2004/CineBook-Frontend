import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Logo from '../Logo';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const firstLetter = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const firstName = user?.name ? user.name.split(" ")[0] : "Guest";
  const role = user?.role || "User";
  const profileImage = user?.profilePic; 

  return (
    <nav className={`navbar navbar-expand-lg sticky-top transition-all py-3 ${
      scrolled ? 'bg-white shadow-sm' : 'bg-white border-bottom'
    }`}>
      <div className="container">
        
        {/* BRAND LOGO */}
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <Logo size={42} /> 
          <div className="d-flex flex-column leading-none">
            <span className="fw-black text-dark fs-4 mb-0" style={{ letterSpacing: '-1px', lineHeight: '1' }}>
              CINE<span className="text-danger">BOOK</span>
            </span>
            <span className="text-muted fw-medium" style={{ fontSize: '10px', marginTop: '-2px' }}>
              PREMIUM BOOKING
            </span>
          </div>
        </Link>

        {/* MOBILE TOGGLER */}
        <button className="navbar-toggler border-0 shadow-none p-2" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <i className="bi bi-list fs-2 text-dark"></i>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          
          {/* NAVIGATION LINKS */}
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 py-3 py-lg-0">
            <li className="nav-item">
              <Link className={`nav-link px-3 fw-semibold ${isActive('/') ? 'text-danger active-link' : 'text-dark opacity-75'}`} to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 fw-semibold ${isActive('/theaters') ? 'text-danger active-link' : 'text-dark opacity-75'}`} to="/theaters">
                Theaters
              </Link>
            </li>

            {user && (
              <li className="nav-item">
                <Link className={`nav-link px-3 fw-semibold ${isActive('/my-bookings') ? 'text-danger active-link' : 'text-dark opacity-75'}`} to="/my-bookings">
                  Booking History
                </Link>
              </li>
            )}
          </ul>

          {/* RIGHT SIDE: AUTH ACTIONS */}
          <div className="d-flex align-items-center gap-2 pb-3 pb-lg-0">
            
            {user ? (
              <div className="dropdown">
                <button 
                  className="btn btn-light d-flex align-items-center gap-2 rounded-pill px-2 py-1 border shadow-sm" 
                  type="button" 
                  id="userDropdown" 
                  data-bs-toggle="dropdown"
                >
                  <div className="position-relative">
                    <div style={{ width: '32px', height: '32px' }} className="d-flex align-items-center justify-content-center profile-avatar overflow-hidden rounded-circle">
                        {profileImage ? (
                          <img 
                            src={profileImage} 
                            alt="Profile" 
                            className="rounded-circle"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        
                        {/* Show initial avatar fallback only when no profile image is available */}
                        <div className="bg-danger d-flex align-items-center justify-content-center text-white small fw-bold"
                          style={{ 
                            width: '32px', 
                            height: '32px', 
                            fontSize: '12px', 
                            display: profileImage ? 'none' : 'flex' 
                          }}>
                          {firstLetter}
                        </div>
                    </div>
                    {/* ONLINE STATUS DOT */}
                    <span className="position-absolute bottom-0 end-0 bg-success border border-white rounded-circle"
                      style={{ width: '10px', height: '10px' }}>
                    </span>
                  </div>

                  <div className="text-start pe-2">
                    <p className="small fw-bold mb-0 text-dark" style={{ lineHeight: '1.2' }}>{firstName}</p>
                    <p className="text-muted mb-0" style={{ fontSize: '9px', textTransform: 'uppercase' }}>
                      {role}
                    </p>
                  </div>
                  <i className="bi bi-chevron-down small text-muted ms-1"></i>
                </button>
                
                <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-3 p-2 rounded-4 animate slideIn">
                  <li>
                    <Link className="dropdown-item rounded-3 py-2" to="/profile">
                      <i className="bi bi-person-circle me-3 text-muted"></i> Account Settings
                    </Link>
                  </li>

                  {role.toLowerCase() === 'theater' && (
                    <>
                      <li><hr className="dropdown-divider opacity-50" /></li>
                      <li>
                        <Link className="dropdown-item rounded-3 py-2 text-primary fw-medium" to="/theater/dashboard">
                          <i className="bi bi-grid-1x2-fill me-3"></i> Theater Management
                        </Link>
                      </li>
                    </>
                  )}

                  {role.toLowerCase() === 'admin' && (
                    <>
                      <li><hr className="dropdown-divider opacity-50" /></li>
                      <li>
                        <Link className="dropdown-item rounded-3 py-2 text-danger fw-medium" to="/admin/dashboard">
                          <i className="bi bi-shield-check me-3"></i> Super Admin Console
                        </Link>
                      </li>
                    </>
                  )}

                  <li><hr className="dropdown-divider opacity-50" /></li>
                  <li>
                    <button onClick={handleLogout} className="dropdown-item rounded-3 py-2 text-danger fw-bold">
                      <i className="bi bi-power me-3"></i> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link className="btn btn-link text-dark text-decoration-none fw-semibold px-3" to="/login">
                  Login
                </Link>
                <Link className="btn btn-danger rounded-pill px-4 py-2 shadow fw-bold" to="/register">
                  Join Free
                </Link>
              </div>
            )}

          </div>
        </div>
      </div>

      <style>{`
        .transition-all { transition: all 0.3s ease; }
        .fw-black { font-weight: 900; }
        .nav-link { position: relative; transition: 0.3s; }
        
        @media (min-width: 992px) {
          .active-link::after {
            content: '';
            position: absolute;
            bottom: -5px;
            left: 1rem;
            right: 1rem;
            height: 3px;
            background: #dc3545;
            border-radius: 2px;
          }
        }

        .animate { animation-duration: 0.2s; -webkit-animation-duration: 0.2s; animation-fill-mode: both; }
        @keyframes slideIn {
          0% { transform: translateY(1rem); opacity: 0; }
          100% { transform: translateY(0rem); opacity: 1; }
        }
        .slideIn { animation-name: slideIn; }

        .dropdown-item:active { background-color: #dc3545; }
        .navbar-toggler:focus { box-shadow: none; }
      `}</style>
    </nav>
  );
};

export default Navbar;