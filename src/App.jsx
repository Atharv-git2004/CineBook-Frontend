import React, { lazy, Suspense, useContext, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext, AuthProvider } from "./context/AuthContext";

// Always needed - Keep sync
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MobileBottomNav from "./components/MobileBottomNav";
import "./App.css";

// Lazy Loaded Auth Pages
const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));

// Lazy Loaded User Pages
const Home = lazy(() => import("./pages/User/Home"));
const MovieDetails = lazy(() => import("./pages/User/MovieDetails"));
const Booking = lazy(() => import("./pages/User/Booking"));
const MyBookings = lazy(() => import("./pages/User/MyBookings"));
const UserProfile = lazy(() => import("./pages/User/UserProfile"));
const BookingSuccess = lazy(() => import("./pages/User/BookingSuccess"));
const TheaterList = lazy(() => import("./pages/User/TheaterList"));
const TheaterDetails = lazy(() => import("./pages/User/TheaterDetails"));
const Payment = lazy(() => import("./pages/User/Payment"));

// Lazy Loaded Theater Pages
const TheaterDashboard = lazy(() => import("./pages/Theater/TheaterDashboard"));
const ManageMovies = lazy(() => import("./pages/Theater/ManageMovies"));
const ManageShows = lazy(() => import("./pages/Theater/ManageShows"));
const AddShow = lazy(() => import("./pages/Theater/AddShow"));
const EditShow = lazy(() => import("./pages/Theater/EditShow"));
const Bookings = lazy(() => import("./pages/Theater/Bookings"));
const RegisterTheater = lazy(() => import("./pages/Theater/RegisterTheater"));

// Lazy Loaded Admin Pages
const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const ManageTheaters = lazy(() => import("./pages/Admin/ManageTheaters"));
const AddMovie = lazy(() => import("./pages/Admin/AddMovie"));
const EditMovie = lazy(() => import("./pages/Theater/EditMovie"));
const TheaterRequests = lazy(() => import("./pages/Admin/TheaterRequests"));
const ManageShowsAdmin = lazy(() => import("./pages/Admin/ManageShowsAdmin"));
const ManageMoviesAdmin = lazy(() => import("./pages/Admin/ManageMoviesAdmin"));

/* ---------------- FALLBACK LOADER ---------------- */
const PageLoader = () => (
  <div className="vh-100 bg-dark d-flex flex-column align-items-center justify-content-center text-white">
    <div className="spinner-border text-danger mb-3" style={{ width: "3rem", height: "3rem" }} role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
    <p className="fw-bold tracking-widest text-uppercase text-secondary small">Loading...</p>
  </div>
);

/* ---------------- LAYOUT CONTROL ---------------- */
const LayoutWrapper = ({ children }) => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Hide Navbar/Footer/MobileBottomNav only for admin and theater-owner panel routes
  // (Keep them visible on public /theaters and /theater/:id pages)
  const theaterPanelPrefixes = [
    "/theater/dashboard",
    "/theater/register-theater",
    "/theater/manage-movies",
    "/theater/manage-shows",
    "/theater/add-show",
    "/theater/edit-show",
    "/theater/bookings",
  ];
  const isPanelPage =
    path.startsWith("/admin") || theaterPanelPrefixes.some((prefix) => path.startsWith(prefix));

  return (
    <>
      {!isPanelPage && <Navbar />}
      <div className={isPanelPage ? "panel-content" : "main-content"}>{children}</div>
      {!isPanelPage && <Footer />}
      {!isPanelPage && <MobileBottomNav />}
    </>
  );
};

/* ---------------- PROTECTED ROUTE ---------------- */
const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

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

/* ---------------- SCROLL TO TOP ---------------- */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, hash]);

  return null;
};

/* ---------------- MAIN APP ---------------- */
function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <LayoutWrapper>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* PUBLIC ROUTES */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/movie/:id" element={<MovieDetails />} />
              <Route path="/theaters" element={<TheaterList />} />
              <Route path="/theater/:id" element={<TheaterDetails />} />

              {/* USER ROUTES (Protected) */}
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <UserProfile />
                  </PrivateRoute>
                }
              />
              <Route
                path="/booking/:showId"
                element={
                  <PrivateRoute>
                    <Booking />
                  </PrivateRoute>
                }
              />
              <Route
                path="/payment"
                element={
                  <PrivateRoute>
                    <Payment />
                  </PrivateRoute>
                }
              />
              <Route
                path="/booking-success"
                element={
                  <PrivateRoute>
                    <BookingSuccess />
                  </PrivateRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <PrivateRoute>
                    <MyBookings />
                  </PrivateRoute>
                }
              />

              {/* THEATER OWNER ROUTES */}
              <Route
                path="/theater/dashboard"
                element={
                  <PrivateRoute role="theater">
                    <TheaterDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/register-theater"
                element={
                  <PrivateRoute role="theater">
                    <RegisterTheater />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/manage-movies"
                element={
                  <PrivateRoute role="theater">
                    <ManageMovies />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/manage-shows"
                element={
                  <PrivateRoute role="theater">
                    <ManageShows />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/add-show"
                element={
                  <PrivateRoute role="theater">
                    <AddShow />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/edit-show/:id"
                element={
                  <PrivateRoute role="theater">
                    <EditShow />
                  </PrivateRoute>
                }
              />
              <Route
                path="/theater/bookings"
                element={
                  <PrivateRoute role="theater">
                    <Bookings />
                  </PrivateRoute>
                }
              />

              {/* SUPER ADMIN ROUTES */}
              <Route
                path="/admin/dashboard"
                element={
                  <PrivateRoute role="admin">
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/manage-theaters"
                element={
                  <PrivateRoute role="admin">
                    <ManageTheaters />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/theater-requests"
                element={
                  <PrivateRoute role="admin">
                    <TheaterRequests />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/add-movie"
                element={
                  <PrivateRoute role="admin">
                    <AddMovie />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/edit-movie/:id"
                element={
                  <PrivateRoute role="admin">
                    <EditMovie />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/manage-shows"
                element={
                  <PrivateRoute role="admin">
                    <ManageShowsAdmin />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/manage-movies"
                element={
                  <PrivateRoute role="admin">
                    <ManageMoviesAdmin />
                  </PrivateRoute>
                }
              />

              {/* 404 PAGE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </LayoutWrapper>
      </Router>
    </AuthProvider>
  );
}

export default App;
