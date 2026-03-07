import { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AdminSidebar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate('/login');
    }
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  const getLinkStyle = (path) => 
    location.pathname === path 
      ? 'active bg-danger text-white shadow-danger' 
      : 'text-secondary opacity-75';

  const NavItem = ({ to, icon, label }) => (
    <li className="nav-item">
      <Link 
        to={to} 
        className={`nav-link mb-2 py-3 px-3 d-flex align-items-center transition-all ${getLinkStyle(to)}`}
        onClick={() => setIsOpen(false)}
      >
        <i className={`bi ${icon} fs-5 me-3`}></i> 
        <span className="nav-label fw-bold">{label}</span>
      </Link>
    </li>
  );

  return (
    <>
      {/* MOBILE TRIGGER - Pulsing effect for visibility on small screens */}
      <button 
        className="btn btn-danger d-lg-none position-fixed top-0 start-0 m-3 z-max shadow-pulse"
        onClick={toggleSidebar}
        aria-label="Toggle Navigation"
      >
        <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-list'} fs-4`}></i>
      </button>

      {/* SIDEBAR PANEL - Adapts from hidden off-canvas to fixed sidebar */}
      <aside 
        className={`admin-sidebar d-flex flex-column p-3 vh-100 border-end border-white border-opacity-5 shadow-2xl transition-all ${isOpen ? 'open' : ''}`} 
        style={{ 
          width: '280px', 
          position: 'fixed', 
          zIndex: 1050,
          backgroundColor: '#050505'
        }}
      >
        {/* Brand Identity */}
        <div className="d-flex align-items-center mb-5 mt-2 px-3">
          <div className="brand-icon-wrapper me-3">
            <i className="bi bi-shield-lock-fill text-danger fs-3"></i>
          </div>
          <span className="fs-4 fw-black tracking-tighter text-white">
            CINE<span className="text-danger">BOOK</span>
            <div className="x-small text-secondary opacity-50 tracking-widest mt-n1 text-uppercase">Admin Suite</div>
          </span>
        </div>
        
        {/* Navigation Groups */}
        <div className="nav-scroll-container custom-scrollbar flex-grow-1 overflow-y-auto px-1">
          <div className="section-header text-uppercase">Core Management</div>
          <ul className="nav nav-pills flex-column mb-4">
            <NavItem to="/admin/dashboard" icon="bi-grid-1x2-fill" label="Dashboard" />
            <NavItem to="/admin/manage-movies" icon="bi-film" label="Movie Library" />
            <NavItem to="/admin/add-movie" icon="bi-plus-circle-fill" label="New Release" />
          </ul>

          <div className="section-header mt-4 text-uppercase">Infrastructure</div>
          <ul className="nav nav-pills flex-column mb-4">
            <NavItem to="/admin/manage-theaters" icon="bi-building-gear" label="Theater Assets" />
            <NavItem to="/admin/theater-requests" icon="bi-envelope-check-fill" label="Verification" />
            <NavItem to="/admin/manage-shows" icon="bi-clock-history" label="Show Times" />
          </ul>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-top border-white border-opacity-5">
          <button 
            onClick={handleLogout} 
            className="btn btn-logout-fluid w-100 d-flex align-items-center justify-content-center py-3 fw-black transition-all"
          >
            <i className="bi bi-power fs-5 me-2"></i> LOGOUT SESSION
          </button>
          <div className="d-flex justify-content-between align-items-center mt-3 px-2 opacity-25 x-small font-monospace text-white">
            <span>SYSTEM v2.4.0</span>
            <span className="text-success fw-bold">● STABLE</span>
          </div>
        </div>
      </aside>

      {/* INTELLIGENT BACKDROP - Blurs background for mobile focus */}
      {isOpen && (
        <div 
          className="sidebar-backdrop d-lg-none position-fixed top-0 start-0 w-100 h-100 z-backdrop"
          onClick={toggleSidebar}
        ></div>
      )}

      <style>{`
        .transition-all { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .fw-black { font-weight: 900; }
        .x-small { font-size: 10px; }
        .tracking-tighter { letter-spacing: -1.5px; }
        .tracking-widest { letter-spacing: 2px; }
        .z-max { z-index: 2000; }
        .z-backdrop { z-index: 1040; background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(8px); }

        .section-header {
          font-size: 10px;
          font-weight: 800;
          color: #555;
          letter-spacing: 2px;
          margin: 0 0 15px 15px;
        }

        .nav-link { 
          border-radius: 14px !important; 
          font-size: 14px; 
          border: 1px solid transparent;
        }
        
        .nav-link:hover:not(.active) { 
          background-color: rgba(220, 53, 69, 0.08) !important; 
          color: #dc3545 !important; 
          border-color: rgba(220, 53, 69, 0.1);
          transform: translateX(5px); 
        }

        .shadow-danger { box-shadow: 0 10px 20px -5px rgba(220, 53, 69, 0.4); }
        .shadow-2xl { box-shadow: 25px 0 50px -12px rgba(0, 0, 0, 0.5); }

        .btn-logout-fluid {
          background: #111;
          color: #dc3545;
          border: 1px solid #222;
          border-radius: 14px;
        }
        .btn-logout-fluid:hover {
          background: #dc3545;
          color: white !important;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(220, 53, 69, 0.3);
        }

        @media (max-width: 991px) {
          .admin-sidebar { left: -280px; }
          .admin-sidebar.open { left: 0; }
        }

        @media (min-width: 992px) {
          .admin-sidebar { left: 0 !important; }
        }

        .shadow-pulse {
          animation: pulse-red 2s infinite;
        }

        @keyframes pulse-red {
          0% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7); }
          70% { box-shadow: 0 0 0 12px rgba(220, 53, 69, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
        }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
      `}</style>
    </>
  );
};

export default AdminSidebar;