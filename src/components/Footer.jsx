import { Link } from "react-router-dom";
import Logo from "../Logo";

const Footer = () => {
  return (
    <footer className="cb-footer pt-5 pb-4 mt-5">
      <div className="container-fluid container-xxl px-3 px-lg-4">
        <div className="row gy-5">
          {/* Brand and About Section */}
          <div className="col-lg-4 col-md-12 text-center text-lg-start">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
              <Logo size={34} />
              <span className="fw-black text-white fs-4" style={{ letterSpacing: "-0.6px" }}>
                CINE<span style={{ color: "#ff2530" }}>BOOK</span>
              </span>
            </Link>
            <p className="small pe-lg-5 lh-lg mb-4" style={{ color: "#8b96ad" }}>
              Your destination for IMAX, Dolby Atmos, and boutique cinema experiences. Browse trailers, preview seat
              views, and lock your tickets in seconds.
            </p>
            <div className="d-flex justify-content-center justify-content-lg-start gap-2">
              <a href="#" className="cb-social-icon" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
              <a href="#" className="cb-social-icon" aria-label="X"><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="cb-social-icon" aria-label="YouTube"><i className="bi bi-youtube"></i></a>
              <a href="#" className="cb-social-icon" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
            </div>
          </div>

          {/* Explore */}
          <div className="col-lg-2 col-6 text-center text-lg-start">
            <h6 className="cb-footer-heading">Explore</h6>
            <ul className="list-unstyled cb-footer-links small">
              <li><Link to="/">Now Showing</Link></li>
              <li><Link to="/">Coming Soon</Link></li>
              <li><Link to="/theaters">Theaters</Link></li>
              <li><Link to="/my-bookings">My Tickets</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="col-lg-2 col-6 text-center text-lg-start">
            <h6 className="cb-footer-heading">Account</h6>
            <ul className="list-unstyled cb-footer-links small">
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><a href="#">Help Center</a></li>
            </ul>
          </div>

          {/* Experience Badges */}
          <div className="col-lg-4 col-md-12 text-center text-lg-start">
            <h6 className="cb-footer-heading">Get the App</h6>
            <p className="small mb-3" style={{ color: "#8b96ad" }}>
              Instant QR e-tickets, real-time seat maps, and exclusive premieres.
            </p>
            <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-lg-start">
              <button type="button" className="cb-app-btn">
                <i className="bi bi-google-play fs-5"></i>
                <div className="text-start">
                  <small>GET IT ON</small>
                  <span>Google Play</span>
                </div>
              </button>
              <button type="button" className="cb-app-btn">
                <i className="bi bi-apple fs-5"></i>
                <div className="text-start">
                  <small>DOWNLOAD ON</small>
                  <span>App Store</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: "rgba(255,255,255,0.08)" }} />

        {/* Bottom Bar */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <p className="mb-0 small" style={{ color: "#64748b" }}>
            © 2026 CineBook Entertainment Pvt. Ltd. All Rights Reserved.
          </p>
          <div className="d-inline-flex flex-wrap justify-content-center gap-2">
            <span className="cb-pay-chip">UPI</span>
            <span className="cb-pay-chip">VISA</span>
            <span className="cb-pay-chip">Mastercard</span>
            <span className="cb-pay-chip">RuPay</span>
          </div>
        </div>
      </div>

      <style>{`
        .cb-footer {
          background: #05060a;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
        }
        .cb-footer-heading {
          font-family: var(--cb-font-display);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #f8fafc;
          margin-bottom: 16px;
        }
        .cb-footer-links li {
          margin-bottom: 10px;
        }
        .cb-footer-links a {
          color: #8b96ad;
          text-decoration: none;
          transition: color 0.2s ease, transform 0.2s ease;
          display: inline-block;
        }
        .cb-footer-links a:hover {
          color: #fff;
          transform: translateX(3px);
        }
        .cb-social-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #cbd5e1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .cb-social-icon:hover {
          background: #e50914;
          border-color: #e50914;
          color: #fff;
          transform: translateY(-2px);
        }
        .cb-app-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          padding: 8px 16px;
          color: #f8fafc;
          transition: all 0.2s ease;
        }
        .cb-app-btn:hover {
          background: rgba(229, 9, 20, 0.16);
          border-color: rgba(229, 9, 20, 0.5);
        }
        .cb-app-btn small {
          display: block;
          font-size: 8px;
          letter-spacing: 0.8px;
          color: #94a3b8;
          line-height: 1;
        }
        .cb-app-btn span {
          font-size: 13px;
          font-weight: 700;
        }
        .cb-pay-chip {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.8px;
          color: #cbd5e1;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 5px 12px;
          border-radius: 8px;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
