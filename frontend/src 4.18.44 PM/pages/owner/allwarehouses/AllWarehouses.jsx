// src/pages/owner/allwarehouses/AllWarehouses.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Warehouse,
  Building,
  MapPin,
  Phone,
  Mail,
  FileText,
  Loader2,
  AlertCircle,
  Search,
  Edit,
  Eye,
  Trash2,
  Plus,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5001/b2bWharehouse";

export default function AllWarehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required. Please log in.");

      const res = await axios.get(`${API}/warehouses/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWarehouses(res.data.warehouses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load warehouses.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return warehouses;
    return warehouses.filter(
      (w) =>
        w.warehouseName.toLowerCase().includes(term) ||
        w.city.toLowerCase().includes(term) ||
        w.state.toLowerCase().includes(term) ||
        w.warehouseType.toLowerCase().includes(term)
    );
  }, [warehouses, search]);

  const getStatusConfig = (status) => {
    switch (status) {
      case "Approved":
        return { icon: CheckCircle, color: "text-green-700", bg: "bg-green-100" };
      case "Pending":
        return { icon: Clock, color: "text-yellow-700", bg: "bg-yellow-100" };
      case "Rejected":
        return { icon: XCircle, color: "text-red-700", bg: "bg-red-100" };
      default:
        return { icon: Clock, color: "text-gray-700", bg: "bg-gray-100" };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <Loader2 className="h-12 w-12 animate-spin text-[#0d6efd]" />
        <p className="mt-3 text-lg font-medium text-gray-700">Loading your warehouses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-pink-50 p-6">
        <AlertCircle className="h-12 w-12 text-red-600 mb-3" />
        <p className="text-red-700 font-medium text-center max-w-md">{error}</p>
        <button
          onClick={fetchWarehouses}
          className="mt-4 px-5 py-2.5 bg-[#0d6efd] hover:bg-blue-700 text-white font-bold rounded-lg transition flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div className="flex items-center gap-3">
            <Warehouse className="h-10 w-10 text-[#0d6efd]" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Warehouses</h1>
              <p className="text-sm text-gray-600 mt-1">
                Manage and monitor all your registered warehouses
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/owner/registration-warehouse")}
            className="flex items-center gap-2 bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-lg transition shadow-sm"
          >
            <Plus className="h-5 w-5" />
            Add Warehouse
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search by name, city, type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] transition bg-white"
            />
          </div>
        </div>

        {/* Warehouse Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-xl font-medium text-gray-600">
              {search ? "No warehouses match your search." : "You haven't registered any warehouses yet."}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {search ? "Try adjusting your search terms." : "Click 'Add Warehouse' to get started."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((w) => {
              const status = getStatusConfig(w.regStatus);
              const StatusIcon = status.icon;

              return (
                <div
                  key={w._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Status Badge */}
                  <div className="flex justify-between items-start mb-3">
                    <span
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${status.bg} ${status.color}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {w.regStatus}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-gray-900 truncate group-hover:text-[#0d6efd] transition">
                    {w.warehouseName}
                  </h3>

                  {/* Details */}
                  <div className="mt-3 space-y-2 text-sm text-gray-600">
                    <p className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-[#0d6efd]" />
                      {w.warehouseType}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#0d6efd]" />
                      {w.city}, {w.state}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-[#0d6efd]" />
                      {w.ownerContact}
                    </p>
                    <a
                      href={`mailto:${w.contactEmail}`}
                      className="flex items-center gap-2 text-[#0d6efd] hover:underline text-xs"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {w.contactEmail}
                    </a>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
                    <button
                      onClick={() => navigate(`/owner/warehouse/${w._id}`)}
                      className="text-xs font-medium text-gray-600 hover:text-[#0d6efd] flex items-center gap-1 transition"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/owner/edit-warehouse/${w._id}`)}
                      className="text-xs font-medium text-gray-600 hover:text-[#0d6efd] flex items-center gap-1 transition"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm("Delete this warehouse?")) {
                          // Add delete logic here
                        }
                      }}
                      className="text-xs font-medium text-red-600 hover:text-red-700 flex items-center gap-1 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}