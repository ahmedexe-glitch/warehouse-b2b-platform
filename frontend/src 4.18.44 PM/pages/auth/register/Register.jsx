import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { UserPlus, Phone, Mail, Lock } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API = "http://localhost:5001/b2bWharehouse";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ When redirected from Google → pre-fill the email
  useEffect(() => {
    const googleEmail = searchParams.get("email");
    if (googleEmail) {
      setForm((prev) => ({ ...prev, email: decodeURIComponent(googleEmail) }));
      toast.info("Google email auto-filled. Please complete your registration.");
    }
  }, [searchParams]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const passwordsMatch = () => form.password === form.confirmPassword;

  // ✅ Create user API
  const createUser = async () => {
    const resp = await axios.post(`${API}/users/create`, {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      email: form.email,
      password: form.password,
      role: form.role,
    });

    if (resp.status === 201 || resp.data.status === 201) {
      toast.success(resp.data.message || "Account created successfully!");
      navigate("/");
    } else {
      toast.error(resp.data.message || "Failed to register user.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!passwordsMatch()) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    if (!form.firstName || !form.lastName || !form.phone) {
      setError("First Name, Last Name, and Phone are required");
      toast.error("First Name, Last Name, and Phone are required");
      return;
    }

    setLoading(true);
    try {
      await createUser();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    window.location.href = `${API}/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8 space-y-6 transform transition-all duration-500 hover:scale-105">
        <div className="flex items-center justify-center">
          <UserPlus className="h-12 w-12 text-green-500 animate-bounce" />
        </div>
        <h2 className="text-3xl font-extrabold text-center text-gray-800 tracking-wide">
          Create an Account
        </h2>

        <button
          onClick={handleGoogleSignup}
          className="w-full bg-blue-600 text-white py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors transform hover:scale-105"
        >
          Sign Up with Google
        </button>

        <div className="flex items-center gap-3">
          <span className="flex-grow border-t border-gray-300" />
          <span className="text-gray-500 text-sm uppercase tracking-wider">or</span>
          <span className="flex-grow border-t border-gray-300" />
        </div>

        {error && (
          <p className="text-red-600 text-sm text-center font-semibold">{error}</p>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-600">First Name</label>
              <input
                name="firstName"
                type="text"
                value={form.firstName}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-600">Last Name</label>
              <input
                name="lastName"
                type="text"
                value={form.lastName}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 text-gray-600 flex items-center gap-1">
              <Phone className="h-5 w-5" />
              Phone
            </label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+1 555-555-5555"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
            />
          </div>

          <div>
            <label className="mb-1 text-gray-600 flex items-center gap-1">
              <Mail className="h-5 w-5" />
              Email
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
              readOnly={!!searchParams.get("email")} // Lock field if from Google
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 text-gray-600 flex items-center gap-1">
                <Lock className="h-5 w-5" />
                Password
              </label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-600">Confirm</label>
              <input
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-gray-600">Role</label>
            <div className="flex gap-6">
              {["customer", "warehouse-owner", "admin"].map((r) => (
                <label key={r} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={form.role === r}
                    onChange={handleChange}
                    className="accent-green-600"
                  />
                  <span className="capitalize">
                    {r === "warehouse-owner"
                      ? "Warehouse Owner"
                      : r === "admin"
                      ? "Admin"
                      : "Customer"}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg shadow-md hover:bg-green-700 transition-all disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center">
          <span className="text-gray-600 text-sm">
            Already have an account?{" "}
            <Link to="/" className="text-blue-600 hover:underline">
              Login
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
