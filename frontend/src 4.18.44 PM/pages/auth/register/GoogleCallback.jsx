import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const GoogleCallback = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      // Extract query params (token, email, role) sent from backend redirect
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      const email = params.get("email");
      const role = params.get("role");

      // Validate values
      if (!token || !email || !role) {
        throw new Error("Missing authentication details in URL");
      }

      // Store token and user info
      localStorage.setItem("authToken", token);
      localStorage.setItem("userData", JSON.stringify({ email, role }));

      // Redirect based on role
      if (role === "admin") {
        navigate("/admin");
      } else if (role === "warehouse-owner") {
        navigate("/owner");
      } else if (role === "customer") {
        navigate("/customer");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Google login error:", err);
      setError("Failed to complete Google login. Please try again.");
      setTimeout(() => navigate("/"), 2000);
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      {error ? (
        <p className="text-red-600 text-lg font-semibold">{error}</p>
      ) : (
        <p className="text-gray-700 text-lg font-semibold">
          Completing Google login, please wait...
        </p>
      )}
    </div>
  );
};

export default GoogleCallback;
