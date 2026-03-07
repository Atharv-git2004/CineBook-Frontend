import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext, AuthProvider } from "./context/AuthContext";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Auth Pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

// User Pages
import Home from "./pages/User/Home";
import MovieDetails from "./pages/User/MovieDetails";
import Booking from "./pages/User/Booking";
import MyBookings from "./pages/User/MyBookings";
import UserProfile from "./pages/User/UserProfile";       
import BookingSuccess from "./pages/User/BookingSuccess"; 
import TheaterList from "./pages/User/TheaterList";       
import TheaterDetails from "./pages/User/TheaterDetails"; 
import Payment from "./pages/User/Payment";               

// Theater Pages
import TheaterDashboard from "./pages/Theater/TheaterDashboard";
import ManageMovies from "./pages/Theater/ManageMovies";
import ManageShows from "./pages/Theater/ManageShows";
import AddShow from "./pages/Theater/AddShow";
import EditShow from "./pages/Theater/EditShow";
import Bookings from "./pages/Theater/Bookings";
import RegisterTheater from "./pages/Theater/RegisterTheater";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ManageTheaters from "./pages/Admin/ManageTheaters";
import AddMovie from "./pages/Admin/AddMovie";
import EditMovie from "./pages/Theater/EditMovie"; 
import TheaterRequests from "./pages/Admin/TheaterRequests";
import ManageShowsAdmin from "./pages/Admin/ManageShowsAdmin";
import ManageMoviesAdmin from "./pages/Admin/ManageMoviesAdmin";

import "./App.css";

/* ---------------- LAYOUT CONTROL ---------------- */
const LayoutWrapper = ({ children }) => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  
  // Checking if current path belongs to a management panel
  const isPanelPage = path.startsWith("/admin") || path.startsWith("/theater");

  return (
    <>
      {!isPanelPage && <Navbar />}
      <div className={isPanelPage ? "panel-content" : "main-content"}>
        {children}
      </div>
      {!isPanelPage && <Footer />}
    </>
  );
};

/* ---------------- PROTECTED ROUTE ---------------- */
const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // 1. While checking if user is logged in (session verification)
  if (loading) {
    return (
      <div className="vh-100 bg-dark d-flex flex-column align-items-center justify-content-center text-white">
        <div className="spinner-border text-danger mb-3" style={{ width: '3rem', height: '3rem' }}></div>
        <p className="fw-bold animate-pulse">VERIFYING SESSION...</p>
      </div>
    );
  }

  // 2. If no user is found after loading is finished
  if (!user) {
    // Save the current location to redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  // 3. Role-based access control
  if (role) {
    const userRole = user.role?.toLowerCase().trim();
    const requiredRole = role.toLowerCase().trim();
    
    if (userRole !== requiredRole) {
      console.warn(`Access Denied: Required ${role}, but user is ${user.role}`);
      return <Navigate to="/" replace />;
    }
  }
  
  return children;
};

/* ---------------- 404 PAGE COMPONENT ---------------- */
const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="vh-100 bg-dark d-flex flex-column align-items-center justify-content-center text-white text-center px-3">
      <h1 className="display-1 fw-bold text-danger">404</h1>
      <h4 className="mb-4 opacity-75">Oops! The page you are looking for doesn't exist.</h4>
      <button onClick={() => navigate("/")} className="btn btn-danger px-4 py-2 rounded-pill shadow">
        Back to Home
      </button>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <LayoutWrapper>
          <Routes>
            {/* ---------------- PUBLIC ROUTES ---------------- */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            <Route path="/theaters" element={<TheaterList />} />
            <Route path="/theater/:id" element={<TheaterDetails />} />

            {/* ---------------- USER ROUTES (Protected) ---------------- */}
            <Route path="/profile" element={<PrivateRoute><UserProfile /></PrivateRoute>} />
            <Route path="/booking/:showId" element={<PrivateRoute><Booking /></PrivateRoute>} />
            <Route path="/payment" element={<PrivateRoute><Payment /></PrivateRoute>} />
            <Route path="/booking-success" element={<PrivateRoute><BookingSuccess /></PrivateRoute>} />
            <Route path="/my-bookings" element={<PrivateRoute><MyBookings /></PrivateRoute>} />

            {/* ---------------- THEATER OWNER ROUTES ---------------- */}
            <Route path="/theater/dashboard" element={<PrivateRoute role="theater"><TheaterDashboard /></PrivateRoute>} />
            <Route path="/theater/register-theater" element={<PrivateRoute role="theater"><RegisterTheater /></PrivateRoute>} />
            <Route path="/theater/manage-movies" element={<PrivateRoute role="theater"><ManageMovies /></PrivateRoute>} />
            <Route path="/theater/manage-shows" element={<PrivateRoute role="theater"><ManageShows /></PrivateRoute>} />
            <Route path="/theater/add-show" element={<PrivateRoute role="theater"><AddShow /></PrivateRoute>} />
            <Route path="/theater/edit-show/:id" element={<PrivateRoute role="theater"><EditShow /></PrivateRoute>} /> 
            <Route path="/theater/bookings" element={<PrivateRoute role="theater"><Bookings /></PrivateRoute>} />

            {/* ---------------- SUPER ADMIN ROUTES ---------------- */}
            <Route path="/admin/dashboard" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/manage-theaters" element={<PrivateRoute role="admin"><ManageTheaters /></PrivateRoute>} />
            <Route path="/admin/theater-requests" element={<PrivateRoute role="admin"><TheaterRequests /></PrivateRoute>} />
            <Route path="/admin/add-movie" element={<PrivateRoute role="admin"><AddMovie /></PrivateRoute>} />
            <Route path="/admin/edit-movie/:id" element={<PrivateRoute role="admin"><EditMovie /></PrivateRoute>} />
            <Route path="/admin/manage-shows" element={<PrivateRoute role="admin"><ManageShowsAdmin /></PrivateRoute>} />
            <Route path="/admin/manage-movies" element={<PrivateRoute role="admin"><ManageMoviesAdmin /></PrivateRoute>} />

            {/* ---------------- 404 PAGE ---------------- */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </LayoutWrapper>
      </Router>
    </AuthProvider>
  );
}

export default App;