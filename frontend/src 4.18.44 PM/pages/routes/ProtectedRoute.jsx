// src/pages/routes/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const location = useLocation();
  const [authChecked, setAuthChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("authToken");
      const stored = localStorage.getItem("userData");

      if (!token || !stored) {
        setAuthorized(false);
        setAuthChecked(true);
        return;
      }

      try {
        const parsed = JSON.parse(stored);
        const userRole = parsed.role ? parsed.role.toLowerCase() : null;

        console.log("🔐 Checking access:", {
          normalizedRole: userRole,
          allowedRoles,
          path: location.pathname,
        });

        if (allowedRoles.includes(userRole)) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
        }
      } catch (err) {
        console.error("Error parsing userData:", err);
        setAuthorized(false);
      }

      setAuthChecked(true);
    };

    // Delay a little so that GoogleCallback can save token first
    const timer = setTimeout(checkAuth, 300);
    return () => clearTimeout(timer);
  }, [allowedRoles, location.pathname]);

  // Show loading screen while verifying auth
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700 text-lg">
        Checking authentication…
      </div>
    );
  }

  // No token or unauthorized role → redirect to login
  if (!authorized) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // ✅ Authorized → render children or nested routes
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
