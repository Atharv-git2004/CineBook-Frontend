import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../../api';

/**
 * Payment Component
 * Handles secure checkout, session timing, and responsive payment method selection.
 */
const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes session

  const bookingData = location.state?.bookingData;

  // Session timer and data validation
  useEffect(() => {
    if (!bookingData) {
      console.error("No booking data found! Redirecting...");
      navigate('/');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          alert("Payment session expired. Please start again.");
          navigate(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [bookingData, navigate]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  /**
   * Finalizes the booking process by sending transaction data to the backend.
   */
  const handleFinalPayment = async () => {
    setProcessing(true);
    try {
      const payload = {
        showId: bookingData.showId,
        theater: bookingData.theaterId, 
        movie: bookingData.movieId,     
        seats: bookingData.seats,
        totalAmount: Number(bookingData.totalPrice), 
        paymentMethod: paymentMethod,
        transactionId: `TXN-${Math.floor(Math.random() * 1000000)}` 
      };

      const res = await API.post('/bookings', payload);

      if (res.data) {
        navigate('/booking-success', { 
          state: { booking: res.data }, 
          replace: true 
        });
      }
    } catch (error) {
      console.error("Payment Error:", error.response?.data);
      const errorMsg = error.response?.data?.message || "Payment processing failed.";
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert("Session Expired: Please Login again.");
        navigate('/login');
      } else {
        alert(`Error: ${errorMsg}`);
      }
      
      setProcessing(false);
    }
  };

  if (!bookingData) return null;

  return (
    <div className="payment-page bg-black min-vh-100 d-flex align-items-center">
      <div className="container-fluid container-xxl py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5 col-xxl-4">
            
            <div className="card border-0 rounded-5 overflow-hidden bg-dark text-white shadow-2xl mb-4 checkout-card">
              {/* Card Header with Timer */}
              <div className="p-4 border-bottom border-secondary border-opacity-25 d-flex justify-content-between align-items-center bg-dark">
                <span className="fw-bold small text-danger tracking-widest">SECURE CHECKOUT</span>
                <div className="timer-badge">
                   <i className="bi bi-clock-history me-2"></i>
                   {formatTime(timeLeft)}
                </div>
              </div>

              <div className="p-4 p-md-5">
                {/* Order Summary Section */}
                <div className="summary-section mb-4">
                    <h2 className="fw-black text-uppercase text-white mb-1 h3 responsive-h2">{bookingData.movieTitle}</h2>
                    <p className="text-danger fw-bold small mb-3 tracking-wide">{bookingData.theaterName}</p>
                    
                    <div className="bg-white bg-opacity-5 p-3 p-md-4 rounded-4 mt-4 border border-secondary border-opacity-10">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="x-small text-white-50 text-uppercase">Tickets ({bookingData.seats.length})</span>
                          <span className="fs-6 fw-bold text-white text-end">{bookingData.seats.join(', ')}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top border-secondary border-opacity-10">
                          <span className="x-small text-white-50 text-uppercase">Total Payable</span>
                          <span className="fs-2 fw-black text-danger">₹{bookingData.totalPrice}</span>
                      </div>
                    </div>
                </div>

                <div className="divider mb-4 opacity-20"></div>

                {/* Payment Method Selection */}
                <h6 className="section-label mb-3 text-white-50 small text-uppercase tracking-wider">Select Payment Method</h6>
                
                <div className="payment-methods d-flex flex-column gap-3 mb-4">
                  <div 
                    className={`method-card-v2 ${paymentMethod === 'upi' ? 'active' : ''}`} 
                    onClick={() => setPaymentMethod('upi')}
                  >
                    <div className="d-flex align-items-center justify-content-between w-100">
                      <div className="d-flex align-items-center">
                        <div className="icon-box me-3">
                          <i className="bi bi-qr-code-scan fs-4 text-danger"></i>
                        </div>
                        <span className="fw-bold">UPI (GPay / PhonePe)</span>
                      </div>
                      <div className="custom-check"></div>
                    </div>
                  </div>

                  <div 
                    className={`method-card-v2 ${paymentMethod === 'card' ? 'active' : ''}`} 
                    onClick={() => setPaymentMethod('card')}
                  >
                    <div className="d-flex align-items-center justify-content-between w-100">
                      <div className="d-flex align-items-center">
                        <div className="icon-box me-3">
                          <i className="bi bi-credit-card-2-front fs-4 text-danger"></i>
                        </div>
                        <span className="fw-bold">Credit / Debit Card</span>
                      </div>
                      <div className="custom-check"></div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <button 
                  onClick={handleFinalPayment}
                  disabled={processing || timeLeft === 0}
                  className={`pay-btn-final w-100 py-3 rounded-4 border-0 mt-2 position-relative ${processing ? 'opacity-75' : ''}`}
                >
                  {processing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      <span>AUTHORIZING...</span>
                    </>
                  ) : (
                    <span className="fw-black">COMPLETE ORDER • ₹{bookingData.totalPrice}</span>
                  )}
                </button>
              </div>
            </div>

            {/* Cancel Action */}
            <button onClick={() => navigate(-1)} className="btn btn-link text-white-50 text-decoration-none w-100 small opacity-50 hover-opacity-100 transition-all">
                <i className="bi bi-arrow-left me-2"></i> Return to seat selection
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .x-small { font-size: 11px; font-weight: 700; }
        
        .checkout-card {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255,255,255,0.05) !important;
        }

        .timer-badge { 
          background: rgba(220, 53, 69, 0.15); 
          padding: 8px 16px; 
          border-radius: 50px; 
          color: #ff4d4d; 
          font-size: 13px; 
          font-weight: 800; 
          border: 1px solid rgba(220, 53, 69, 0.3); 
          backdrop-filter: blur(4px);
        }

        .icon-box {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.03);
          border-radius: 12px;
        }

        .method-card-v2 { 
          padding: 20px; 
          background: rgba(255,255,255,0.03); 
          border: 1px solid rgba(255,255,255,0.1); 
          border-radius: 20px; 
          cursor: pointer; 
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
        }

        .method-card-v2:hover { 
          background: rgba(255,255,255,0.07); 
          border-color: rgba(255,255,255,0.2);
        }

        .method-card-v2.active { 
          border-color: #dc3545; 
          background: rgba(220, 53, 69, 0.08); 
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -5px rgba(220, 53, 69, 0.2);
        }

        .custom-check { 
          width: 22px; 
          height: 22px; 
          border: 2px solid rgba(255,255,255,0.2); 
          border-radius: 50%; 
          position: relative; 
          transition: 0.3s;
        }

        .method-card-v2.active .custom-check { 
          background: #dc3545; 
          border-color: #dc3545; 
        }

        .method-card-v2.active .custom-check::after { 
          content: '✓'; 
          position: absolute; 
          color: white; 
          font-size: 12px; 
          top: 50%; 
          left: 50%; 
          transform: translate(-50%, -50%); 
        }

        .pay-btn-final { 
          background: #dc3545; 
          color: white; 
          font-weight: 900; 
          letter-spacing: 1px; 
          transition: 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
          box-shadow: 0 8px 25px rgba(220, 53, 69, 0.4); 
        }

        .pay-btn-final:hover:not(:disabled) { 
          background: #ff3e4e; 
          transform: translateY(-3px); 
          box-shadow: 0 15px 35px rgba(220, 53, 69, 0.5); 
        }

        .transition-all { transition: all 0.3s ease; }

        @media (max-width: 576px) {
          .responsive-h2 { font-size: 1.5rem; }
          .pay-btn-final { font-size: 0.9rem; }
          .method-card-v2 { padding: 15px; }
        }

        /* 4K Optimization */
        @media (min-width: 2500px) {
          .checkout-card { transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default Payment;