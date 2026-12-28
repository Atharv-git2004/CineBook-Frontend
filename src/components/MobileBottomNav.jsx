import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const MobileBottomNav = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const path = location.pathname;

  // Hide on booking checkout flow so the sticky Pay bar stays unobstructed
  const hideOnPaths = ["/booking/", "/payment", "/booking-success"];
  if (hideOnPaths.some((p) => path.startsWith(p))) {
    return null;
  }

  const role = (user?.role || "").toLowerCase();
  const panelPath = role === "admin" ? "/admin/dashboard" : role === "theater" ? "/theater/dashboard" : null;

  const isActive = (target) => {
    if (target === "/") return path === "/" || path.startsWith("/movie/");
    if (target === "/theaters") return path.startsWith("/theater");
    if (target === "/my-bookings") return path.startsWith("/my-bookings");
    if (target === "/profile") return path === "/profile" || path === "/login" || path === "/register";
    return path.startsWith(target);
  };

  const tabs = [
    { to: "/", label: "Movies", icon: "bi-film", activeIcon: "bi-film" },
    { to: "/theaters", label: "Theaters", icon: "bi-building", activeIcon: "bi-building-fill" },
    {
      to: user ? "/my-bookings" : "/login",
      label: "Tickets",
      icon: "bi-ticket-perforated",
      activeIcon: "bi-ticket-perforated-fill",
    },
    ...(panelPath
      ? [
          {
            to: panelPath,
            label: role === "admin" ? "Admin" : "Console",
            icon: role === "admin" ? "bi-shield" : "bi-grid-1x2",
            activeIcon: role === "admin" ? "bi-shield-check" : "bi-grid-1x2-fill",
          },
        ]
      : []),
    {
      to: user ? "/profile" : "/login",
      label: user ? "Profile" : "Sign In",
      icon: "bi-person-circle",
      activeIcon: "bi-person-fill",
    },
  ];

  return (
    <nav className="cb-bottom-nav d-lg-none" aria-label="Mobile navigation">
      <div className="cb-bottom-nav-inner">
        {tabs.map((tab, idx) => {
          const active =
            tab.label === "Tickets" && !user ? false : isActive(tab.to);
          return (
            <Link
              key={`${tab.label}-${idx}`}
              to={tab.to}
              className={`cb-bnav-item ${active ? "active" : ""}`}
            >
              <span className="cb-bnav-icon-wrap">
                <i className={`bi ${active ? tab.activeIcon : tab.icon}`}></i>
              </span>
              <span className="cb-bnav-label">{tab.label}</span>
            </Link>
          );
        })}
      </div>

      <style>{`
        .cb-bottom-nav {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1045;
          padding: 0 10px calc(8px + env(safe-area-inset-bottom, 0px));
          pointer-events: none;
        }
        .cb-bottom-nav-inner {
          pointer-events: auto;
          display: flex;
          align-items: center;
          justify-content: space-around;
          background: rgba(11, 13, 20, 0.9);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 22px;
          padding: 6px 6px;
          box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.03) inset;
          max-width: 520px;
          margin: 0 auto;
        }
        .cb-bnav-item {
          position: relative;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          text-decoration: none;
          color: #8b96ad;
          padding: 7px 4px;
          min-height: 52px;
          border-radius: 16px;
          transition: color 0.2s ease, transform 0.15s ease, background 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .cb-bnav-item:active {
          transform: scale(0.92);
        }
        .cb-bnav-icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 28px;
          border-radius: 999px;
          font-size: 1.18rem;
          transition: all 0.22s ease;
        }
        .cb-bnav-label {
          font-family: var(--cb-font-display);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2px;
          line-height: 1;
        }
        .cb-bnav-item.active {
          color: #fff;
        }
        .cb-bnav-item.active .cb-bnav-icon-wrap {
          background: linear-gradient(135deg, #ff1e29 0%, #c80812 100%);
          color: #fff;
          box-shadow: 0 6px 18px rgba(229, 9, 20, 0.45);
        }
      `}</style>
    </nav>
  );
};

export default MobileBottomNav;
