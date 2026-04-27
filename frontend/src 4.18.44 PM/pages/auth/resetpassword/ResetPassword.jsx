import React, { useState } from "react";
import { RefreshCw, Send, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

const API = "http://localhost:5001/b2bWharehouse";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(""); // Success or specific error message state
  const [error, setError] = useState(""); // General error state

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      // NOTE: Assuming your backend has a reset password endpoint
      const response = await axios.post(`${API}/auth/request_password_reset`, { email });
      
      setMessage(
        response.data.message || 
        "If an account with that email exists, a password reset link has been sent."
      );
      toast.info("Password reset request sent.");

    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send reset link. Please check your email.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-3xl p-8 space-y-7 border border-gray-100 transition-all duration-300 hover:shadow-4xl">
        
        {/* Header */}
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
            <RefreshCw className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Forgot Password?
          </h2>
          <p className="text-sm text-gray-500 text-center">
            We will send you a link to reset your password.
          </p>
        </div>

        {/* Message Display */}
        {message && (
          <p className="p-3 bg-green-50 text-green-700 text-sm text-center font-semibold rounded-lg border border-green-200">
            {message}
          </p>
        )}
        {error && (
          <p className="p-3 bg-red-50 text-red-700 text-sm text-center font-semibold rounded-lg border border-red-200">
            {error}
          </p>
        )}

        <form onSubmit={handleResetPassword} className="space-y-5">
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block mb-1 text-sm font-medium text-gray-700">Email Address</label>
            <input
              id="email"
              type="email"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-md hover:bg-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sending Link...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Send Reset Link
              </>
            )}
          </button>
        </form>

        {/* Back to Login Link */}
        <div className="text-center text-sm text-gray-600 pt-2">
          Remember your password?{" "}
          <Link to="/" className="text-blue-600 font-semibold hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;