// src/pages/admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  Settings,
  Users,
  LayoutDashboard,
  Bell,
  Package,
  Warehouse,
  AlertCircle,
} from "lucide-react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:5001/api/warehouse-services";

const AdminDashboard = () => {
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        setError("");
        const token = localStorage.getItem("authToken");
        if (!token) {
          setError("No token found. Please log in again.");
          setLoading(false);
          return;
        }

        const res = await axios.get(`${API}/all-offers`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setOffers(res.data.offers || []);
      } catch (err) {
        console.error("Error fetching offers:", err);
        if (err.response?.status === 401) {
          setError("Unauthorized. Please log in again.");
        } else {
          setError("Failed to fetch offers");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-4xl mx-auto">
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
          <LayoutDashboard className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
        <div className="text-sm text-gray-500">
          Admin > Dashboard
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-200">
          <Users className="h-6 w-6 text-[#0d6efd] mb-3" />
          <h2 className="text-xl font-semibold text-gray-800">Users</h2>
          <p className="text-sm text-gray-600 mt-1">Manage accounts & permissions</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-200">
          <Settings className="h-6 w-6 text-[#0d6efd] mb-3" />
          <h2 className="text-xl font-semibold text-gray-800">Settings</h2>
          <p className="text-sm text-gray-600 mt-1">System configuration</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-200">
          <Bell className="h-6 w-6 text-[#0d6efd] mb-3" />
          <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
          <p className="text-sm text-gray-600 mt-1">Alerts & updates</p>
        </div>
      </div>

      {/* Admin Navigation */}
      <div className="flex flex-wrap gap-4">
        <Link
          to="/admin/warehouses"
          className="bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-lg transition shadow-md flex items-center gap-2"
        >
          <Warehouse className="h-5 w-5" />
          Manage Warehouses
        </Link>

        <Link
          to="/admin/inventory"
          className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-lg transition shadow-md flex items-center gap-2"
        >
          <Package className="h-5 w-5" />
          Go to Inventory
        </Link>
      </div>

      {/* Service Offers Preview */}
      {offers.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Active Service Offers ({offers.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.slice(0, 6).map((offer) => (
              <div
                key={offer._id}
                className="border border-gray-200 rounded-lg p-4 hover:border-[#0d6efd] transition"
              >
                <p className="font-medium text-gray-900">{offer.serviceName}</p>
                <p className="text-sm text-gray-600">{offer.warehouseId?.warehouseName}</p>
                <p className="text-sm font-bold text-green-600">${offer.price}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;