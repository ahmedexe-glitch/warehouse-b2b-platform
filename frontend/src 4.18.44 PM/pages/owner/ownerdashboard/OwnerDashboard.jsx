// frontend/src/pages/owner/OwnerDashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Warehouse,
  ClipboardList,
  Package,
  TrendingUp,
  UserCog,
  MapPin,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const OwnerDashboard = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("No authentication token found.");

        const res = await axios.get("http://localhost:5001/b2bWharehouse/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setWarehouses(res.data.warehouses || []);
      } catch (err) {
        console.error("Error fetching warehouses:", err);
        setError(err.response?.data?.message || "Failed to load warehouses.");
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
        <AlertCircle className="h-5 w-5" />
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Warehouse className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Owner Dashboard</h1>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Dashboard
        </div>
      </div>

      {/* Warehouses Section */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Warehouses</h2>

        {warehouses.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
            <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg text-gray-600">
              You haven't registered any warehouses yet.
            </p>
            <a
              href="/owner/registration-warehouse"
              className="inline-block mt-4 bg-[#0d6efd] hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold transition"
            >
              Register Your First Warehouse
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {warehouses.map((w) => (
              <div
                key={w._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0d6efd]" />
                    {w.warehouseName}
                  </h3>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${
                      w.regStatus === "Approved"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {w.regStatus}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    {w.city}, {w.state}, {w.country}
                  </p>
                  <p className="flex items-center gap-2 font-medium text-gray-800">
                    <Package className="h-3.5 w-3.5 text-[#0d6efd]" />
                    {w.capacity} sq ft
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Navigation */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/owner/all-warehouses"
            className="bg-[#0d6efd] hover:bg-blue-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
          >
            <Warehouse className="h-5 w-5" />
            Manage Warehouses
          </a>

          <a
            href="/owner/booking-requests"
            className="bg-orange-600 hover:bg-orange-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
          >
            <ClipboardList className="h-5 w-5" />
            Booking Requests
          </a>

          <a
            href="/owner/service-offerings"
            className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
          >
            <Package className="h-5 w-5" />
            Service Offerings
          </a>
        </div>
      </div>

      {/* Analytics & Profile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <a
          href="/owner/analytics"
          className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm hover:shadow-md transition flex items-start gap-3"
        >
          <TrendingUp className="h-6 w-6 text-purple-600 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Analytics</h3>
            <p className="text-sm text-gray-600">Track bookings, revenue, and performance</p>
          </div>
        </a>

        <a
          href="/owner/profile"
          className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm hover:shadow-md transition flex items-start gap-3"
        >
          <UserCog className="h-6 w-6 text-emerald-600 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Profile</h3>
            <p className="text-sm text-gray-600">Update your business and contact info</p>
          </div>
        </a>
      </div>
    </div>
  );
};

export default OwnerDashboard;