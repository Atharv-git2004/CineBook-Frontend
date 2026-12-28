import React from 'react'; //atharv
import ReactDOM from 'react-dom/client';
import App from './App';

// External Authentication Provider
import { GoogleOAuthProvider } from '@react-oauth/google';

// Global Authentication State Context
import { AuthProvider } from './context/AuthContext'; 

/** * UI FRAMEWORK & ASSETS
 * Bootstrap is configured here to provide a fluid grid system 
 * that supports universal responsiveness across all screen breakpoints.
 */
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

// Custom Global Styling
import './index.css'; 

/**
 * GOOGLE OAUTH CONFIGURATION
 * Replace this with your production client ID in environment variables for better security.
 */
const GOOGLE_CLIENT_ID = "61899225059-jdv7nne1js1g4588mui77jdn1d86jgie.apps.googleusercontent.com";

const root = ReactDOM.createRoot(document.getElementById('root'));

/**
 * COMPONENT TREE WRAPPERS
 * 1. React.StrictMode: Highlights potential problems in the application.
 * 2. GoogleOAuthProvider: Enables Google Social Login across the app.
 * 3. AuthProvider: Manages local user sessions and JWT state.
 */
root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
