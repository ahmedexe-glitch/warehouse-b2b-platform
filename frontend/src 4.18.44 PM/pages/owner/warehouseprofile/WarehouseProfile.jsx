// src/pages/owner/WarehouseProfile.jsx
import React, { useState, useEffect } from "react";
import {
  Building2,
  User,
  Save,
  Loader2,
  AlertCircle,
  Mail,
  Phone,
  CheckCircle,
} from "lucide-react";
import axios from "axios";

const API = "http://localhost:5001/b2bWharehouse";

const WarehouseProfile = () => {
  const [profile, setProfile] = useState({
    owner: "",
    role: "",
    phone: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setError("");
        setSuccess("");
        const stored = localStorage.getItem("userData");
        if (!stored) throw new Error("No user data found.");

        const { id, email } = JSON.parse(stored);
        if (!id || !email) throw new Error("Invalid user data.");

        const tokenRes = await axios.post(`${API}/auth/jwt_token`, { email });
        const token = tokenRes.data.token;

        const res = await axios.get(`${API}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = res.data;
        setProfile({
          owner: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          role: user.role || "",
          phone: user.phone || "",
          email: user.email || "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    setSuccess("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const stored = localStorage.getItem("userData");
      const { id, email } = JSON.parse(stored);
      const tokenRes = await axios.post(`${API}/auth/jwt_token`, { email });
      const token = tokenRes.data.token;

      const [firstName, ...lastNameParts] = profile.owner.split(" ");
      const lastName = lastNameParts.join(" ");

      await axios.put(
        `${API}/users/${id}`,
        {
          firstName,
          lastName,
          phone: profile.phone,
          email: profile.email,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-2xl mx-auto">
        <AlertCircle className="h-5 w-5" />
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Warehouse Owner Profile</h1>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Profile
        </div>
      </div>

      {/* Success */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          {success}
        </div>
      )}

      {/* Profile Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Owner Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <User className="h-4 w-4 text-[#0d6efd]" />
                Owner Name
              </label>
              <input
                name="owner"
                value={profile.owner}
                onChange={handleChange}
                placeholder="First Last"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent transition"
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <User className="h-4 w-4 text-[#0d6efd]" />
                Role
              </label>
              <input
                name="role"
                value={profile.role}
                readOnly
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0d6efd]" />
                Email
              </label>
              <input
                name="email"
                type="email"
                value={profile.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#0d6efd]" />
                Phone
              </label>
              <input
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleChange}
                placeholder="+92 300 1234567"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent"
              />
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full sm:w-auto bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold px-8 py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md"
            >
              {saving ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WarehouseProfile;