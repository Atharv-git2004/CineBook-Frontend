import { createContext, useState, useEffect, useMemo } from "react";
import API from "../api";

/**
 * 1. Create the Authentication Context
 */
export const AuthContext = createContext();

/**
 * 2. AuthProvider Component
 * Manages user state, session persistence, and API authorization headers.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Sync Session: Restores user data and token from localStorage on app load.
   */
  useEffect(() => {
    const syncUser = () => {
      try {
        const savedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (savedUser && token) {
          // Sanitize token to remove potential quotes
          const cleanToken = token.replace(/"/g, '');
          const parsedUser = JSON.parse(savedUser);
          
          setUser(parsedUser);

          // Configure global API authorization header
          API.defaults.headers.common["Authorization"] = `Bearer ${cleanToken}`;
          
          console.log("Session successfully restored for:", parsedUser.email);
        }
      } catch (error) {
        console.error("Auth Context Sync Error:", error);
        // Clear corrupted local storage data
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      } finally {
        // Ensure loading state is disabled only after storage check
        setLoading(false);
      }
    };

    syncUser();
  }, []);

  /**
   * Login: Processes response data and updates global state/storage.
   */
  const login = (responseData) => {
    try {
      const actualData = responseData.data || responseData;
      const { token, ...userObj } = actualData;

      if (token) {
        const cleanToken = token.replace(/"/g, '');
        
        localStorage.setItem("token", cleanToken);
        localStorage.setItem("user", JSON.stringify(userObj));

        API.defaults.headers.common["Authorization"] = `Bearer ${cleanToken}`;

        setUser(userObj);
      }
    } catch (error) {
      console.error("Login Context Error:", error);
    }
  };

  /**
   * Logout: Clears all session data and redirects to login page.
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    
    delete API.defaults.headers.common["Authorization"];
    
    // Hard redirect to clear any lingering sensitive states
    window.location.href = "/login";
  };

  // Memoizing the context value to optimize performance and prevent unnecessary re-renders
  const authValue = useMemo(() => ({
    user,
    setUser,
    login,
    logout,
    loading
  }), [user, loading]);

  return (
    <AuthContext.Provider value={authValue}>
      {!loading ? (
        children
      ) : (
        /* RESPONSIVE LOADING SCREEN */
        <div className="vh-100 d-flex justify-content-center align-items-center bg-dark text-white px-3">
          <div className="text-center">
            <div 
              className="spinner-border text-danger shadow-sm border-3" 
              role="status"
              style={{ width: '3.5rem', height: '3.5rem' }}
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-4 fw-bold text-uppercase tracking-widest small opacity-75">
              Securely Loading your Session...
            </p>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};