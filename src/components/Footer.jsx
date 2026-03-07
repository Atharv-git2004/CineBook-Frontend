import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-dark text-white pt-5 pb-3 mt-5 border-top border-secondary border-opacity-25">
      <div className="container">
        <div className="row gy-5">
          
          {/* Brand and About Section */}
          <div className="col-lg-4 col-md-12 text-center text-lg-start">
            <h4 className="fw-bold text-danger mb-3 tracking-tighter">CINEBOOK</h4>
            <p className="text-secondary small pe-lg-5 lh-lg">
              Experience the best of cinema in your city. From the latest blockbusters to independent films, book your tickets easily and enjoy the show!
            </p>
            <div className="d-flex justify-content-center justify-content-lg-start gap-3 mt-4">
              <a href="#" className="social-icon"><i className="bi bi-facebook"></i></a>
              <a href="#" className="social-icon"><i className="bi bi-instagram"></i></a>
              <a href="#" className="social-icon"><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="social-icon"><i className="bi bi-youtube"></i></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-6 text-center text-lg-start">
            <h6 className="fw-bold mb-4 text-uppercase small tracking-widest">Movies</h6>
            <ul className="list-unstyled footer-links small">
              <li className="mb-2"><Link to="/">Now Showing</Link></li>
              <li className="mb-2"><Link to="/">Coming Soon</Link></li>
              <li className="mb-2"><Link to="/">Trending</Link></li>
              <li className="mb-2"><Link to="/theaters">Theaters</Link></li>
            </ul>
          </div>

          {/* Support Section */}
          <div className="col-lg-2 col-6 text-center text-lg-start">
            <h6 className="fw-bold mb-4 text-uppercase small tracking-widest">Support</h6>
            <ul className="list-unstyled footer-links small">
              <li className="mb-2"><Link to="/profile">My Account</Link></li>
              <li className="mb-2"><a href="#">Help Center</a></li>
              <li className="mb-2"><a href="#">Privacy Policy</a></li>
              <li className="mb-2"><a href="#">Terms & Conditions</a></li>
            </ul>
          </div>

          {/* App Download Section */}
          <div className="col-lg-4 col-md-12 text-center text-lg-start">
            <h6 className="fw-bold mb-4 text-uppercase small tracking-widest">Download Our App</h6>
            <p className="text-secondary small mb-4">Get exclusive offers and book tickets on the go.</p>
            <div className="d-flex flex-column flex-sm-row flex-lg-column gap-2 justify-content-center justify-content-lg-start">
              <button className="btn btn-outline-secondary btn-app d-flex align-items-center justify-content-center gap-2 py-2">
                <i className="bi bi-google-play fs-5"></i>
                <div className="text-start">
                  <small className="d-block" style={{ fontSize: '8px' }}>GET IT ON</small>
                  <span className="fw-bold">Google Play</span>
                </div>
              </button>
              <button className="btn btn-outline-secondary btn-app d-flex align-items-center justify-content-center gap-2 py-2">
                <i className="bi bi-apple fs-5"></i>
                <div className="text-start">
                  <small className="d-block" style={{ fontSize: '8px' }}>Download on the</small>
                  <span className="fw-bold">App Store</span>
                </div>
              </button>
            </div>
          </div>

        </div>

        <hr className="my-5 opacity-10 border-secondary" />

        {/* Bottom Bar */}
        <div className="row align-items-center pb-3">
          <div className="col-md-6 text-center text-md-start">
            <p className="text-secondary" style={{ fontSize: '12px' }}>
              © 2026 CineBook Entertainment Pvt. Ltd. All Rights Reserved.
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end mt-4 mt-md-0">
            <img 
              src="https://help.razorpay.com/hc/article_attachments/9073331908505/pasted_image_0__3_.png" 
              alt="Payment Partners" 
              className="payment-img"
            />
          </div>
        </div>
      </div>

      <style>{`
        .tracking-tighter { letter-spacing: -1px; }
        .tracking-widest { letter-spacing: 1.5px; }
        
        .social-icon { 
          color: #6c757d; 
          font-size: 1.25rem; 
          transition: 0.3s; 
        }
        .social-icon:hover { color: #dc3545; transform: translateY(-3px); }

        .footer-links a { 
          text-decoration: none; 
          color: #6c757d; 
          transition: 0.3s; 
        }
        .footer-links a:hover { color: white; padding-left: 5px; }

        .btn-app { 
          border-radius: 8px; 
          min-width: 160px; 
          border-color: #333; 
          transition: 0.3s;
        }
        .btn-app:hover { 
          background: #dc3545; 
          border-color: #dc3545; 
          color: white; 
        }

        .payment-img { 
          height: 22px; 
          opacity: 0.5; 
          filter: grayscale(1) brightness(1.5); 
          transition: 0.3s;
        }
        .payment-img:hover { opacity: 1; filter: none; }

        @media (max-width: 768px) {
          .btn-app { width: 100%; }
        }
      `}</style>
    </footer>
  );
};

export default Footer;