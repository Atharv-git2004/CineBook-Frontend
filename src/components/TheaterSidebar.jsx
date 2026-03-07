import { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const TheaterSidebar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    if (window.confirm("Confirm system logout?")) {
      logout();
      navigate('/login');
    }
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  const isActive = (path) => 
    location.pathname === path 
      ? 'active-nav shadow-lg fw-bold' 
      : 'inactive-nav opacity-75';

  const NavLinkItem = ({ to, icon, label }) => (
    <li className="nav-item-wrapper mb-2">
      <Link 
        to={to} 
        className={`nav-link d-flex align-items-center transition-all ${isActive(to)}`}
        onClick={() => setIsOpen(false)}
      >
        <div className="icon-box d-flex align-items-center justify-content-center me-3">
          <i className={`bi ${icon}`}></i>
        </div> 
        <span className="nav-label">{label}</span>
      </Link>
    </li>
  );

  return (
    <>
      {/* GLOBAL MOBILE TRIGGER */}
      <button 
        className={`sidebar-toggle-btn d-lg-none ${isOpen ? 'open' : ''}`}
        onClick={toggleSidebar}
        aria-label="Toggle Menu"
      >
        <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-text-left'}`}></i>
      </button>

      {/* PRIMARY SIDEBAR BODY */}
      <aside 
        className={`universal-sidebar vh-100 d-flex flex-column transition-all ${isOpen ? 'show-sidebar' : ''}`}
      >
        {/* Brand Identity Section */}
        <div className="sidebar-header p-4">
          <Link to="/theater/dashboard" className="text-decoration-none d-flex align-items-center gap-3">
            <div className="brand-logo bg-danger">
              <i className="bi bi-film text-white fs-5"></i>
            </div>
            <div className="brand-text">
              <span className="fs-5 fw-black text-white tracking-tighter d-block">THEATER <span className="text-danger">PRO</span></span>
              <span className="text-secondary x-small fw-bold tracking-widest text-uppercase">Management Console</span>
            </div>
          </Link>
        </div>
        
        <div className="menu-divider px-4 mb-3">
          <span className="text-muted extra-small fw-bold text-uppercase tracking-widest opacity-50">Operations</span>
        </div>

        {/* Dynamic Navigation */}
        <ul className="nav nav-pills flex-column mb-auto px-3 overflow-y-auto custom-sidebar-scroll">
          <NavLinkItem to="/theater/dashboard" icon="bi-speedometer2" label="Analytics" />
          <NavLinkItem to="/theater/register-theater" icon="bi-shop-window" label="My Property" />
          <NavLinkItem to="/theater/manage-movies" icon="bi-camera-reels" label="Library" />
          <NavLinkItem to="/theater/manage-shows" icon="bi-calendar-event" label="Schedule" />
          <NavLinkItem to="/theater/add-show" icon="bi-plus-circle-dotted" label="New Show" />
          <NavLinkItem to="/theater/bookings" icon="bi-cash-stack" label="Transactions" />
        </ul>

        {/* Sidebar Footer / User Profile */}
        <div className="sidebar-footer p-3">
          <button 
            onClick={handleLogout} 
            className="btn btn-logout-fluid w-100 d-flex align-items-center justify-content-center gap-2"
          >
            <i className="bi bi-power"></i> <span>SECURE LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* DIMMER OVERLAY FOR MOBILE VIEW */}
      {isOpen && (
        <div className="sidebar-overlay d-lg-none" onClick={toggleSidebar}></div>
      )}

      <style>{`
        /* Sidebar Sizing & Positioning */
        .universal-sidebar {
          width: 280px;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1050;
          background: #0a0a0a;
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          box-shadow: 20px 0 50px rgba(0, 0, 0, 0.5);
        }

        /* Responsive Visibility */
        @media (max-width: 991px) {
          .universal-sidebar { left: -280px; }
          .universal-sidebar.show-sidebar { left: 0; }
        }

        /* Branding Elements */
        .brand-logo { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3); }
        .fw-black { font-weight: 900; }
        .x-small { font-size: 9px; }
        .extra-small { font-size: 10px; }

        /* Navigation Item Styling */
        .nav-link { 
          padding: 12px 16px;
          border-radius: 14px;
          color: #94a3b8 !important;
          transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .icon-box { font-size: 18px; width: 24px; }
        .nav-label { font-size: 14px; font-weight: 600; letter-spacing: 0.3px; }

        /* Interaction States */
        .active-nav { 
          background: #dc3545 !important; 
          color: white !important; 
        }
        .active-nav .icon-box { color: white; }

        .nav-link:hover:not(.active-nav) {
          background: rgba(255, 255, 255, 0.03);
          color: #fff !important;
          transform: translateX(5px);
        }

        /* Mobile Trigger Button */
        .sidebar-toggle-btn {
          position: fixed;
          top: 15px;
          left: 15px;
          z-index: 1100;
          width: 45px;
          height: 45px;
          border-radius: 12px;
          background: #dc3545;
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          box-shadow: 0 8px 20px rgba(220, 53, 69, 0.4);
          transition: 0.3s;
        }
        .sidebar-toggle-btn.open { background: #000; left: 220px; }

        /* UI Overlays */
        .sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(4px);
          z-index: 1040;
        }

        /* Button Polish */
        .btn-logout-fluid {
          background: rgba(220, 53, 69, 0.1);
          border: 1px solid rgba(220, 53, 69, 0.2);
          color: #dc3545;
          padding: 14px;
          border-radius: 14px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          transition: 0.3s;
        }
        .btn-logout-fluid:hover {
          background: #dc3545;
          color: white;
          box-shadow: 0 10px 20px rgba(220, 53, 69, 0.2);
        }

        /* Custom Scrollbar */
        .custom-sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </>
  );
};

export default TheaterSidebar;