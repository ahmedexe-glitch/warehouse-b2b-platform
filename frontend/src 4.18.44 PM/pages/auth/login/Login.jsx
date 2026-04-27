// src/auth/login/Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Lock, LogIn } from "lucide-react";
import { toast } from "react-toastify";

const API = "http://localhost:5001/b2bWharehouse";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // STEP A: Get service token
      const tokenResp = await axios.post(`${API}/auth/jwt_token`, { email });
      const serviceToken = tokenResp.data.token;

      // STEP B: Login with credentials
      const loginResp = await axios.post(
        `${API}/auth/login`,
        { email, password },
        {
          headers: { Authorization: `Bearer ${serviceToken}` },
        }
      );

      console.log("📦 Backend loginResp.data:", loginResp.data);

      const { id, role, email: userEmail } = loginResp.data.user; // 👈 FIXED

      // normalize role
      const normalizedRole = role ? role.toLowerCase() : "";

      // Save to localStorage
      localStorage.setItem("authToken", loginResp.data.token); // 👈 use token returned by backend
      localStorage.setItem(
        "userData",
        JSON.stringify({ id, email: userEmail, role: normalizedRole })
      );

      toast.success("Login successful!");

      // Redirect
      if (normalizedRole === "admin") {
        navigate("/admin");
      } else if (normalizedRole === "warehouse-owner") {
        navigate("/owner");
      } else if (normalizedRole === "customer") {
        navigate("/customer");
      } else {
        navigate("/");
      }

    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API}/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8 space-y-6">
        <div className="flex items-center justify-center">
          <Lock className="h-12 w-12 text-blue-600 animate-bounce" />
        </div>
        <h2 className="text-3xl font-extrabold text-center text-gray-800">
          Welcome Back
        </h2>

        {/* Google Login */}
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-red-500 text-white py-3 rounded-lg shadow-md flex items-center justify-center gap-2 hover:bg-red-600 transition-all"
        >
          Sign in with Google
        </button>

        <div className="flex items-center gap-3">
          <span className="flex-grow border-t border-gray-300"></span>
          <span className="text-gray-500 text-sm uppercase tracking-wider">
            or
          </span>
          <span className="flex-grow border-t border-gray-300"></span>
        </div>

        {error && (
          <p className="text-red-600 text-sm text-center font-semibold">
            {error}
          </p>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block mb-1 text-gray-600">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block mb-1 text-gray-600">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-60"
          >
            <LogIn className="h-6 w-6" />
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="text-center">
          <Link
            to="/reset-password"
            className="text-blue-600 hover:underline text-sm"
          >
            Forgot your password?
          </Link>
        </div>
        <div className="text-center text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link to="/register" className="text-blue-600 hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
