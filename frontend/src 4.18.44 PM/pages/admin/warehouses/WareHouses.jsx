// src/pages/admin/WareHouses.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Warehouse as WarehouseIcon,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  User,
  Pencil,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5001/b2bWharehouse";
const PAGE_SIZE = 20;

export default function WareHouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        setError("");
        const stored = localStorage.getItem("userData");
        if (!stored) throw new Error("No user data found.");

        const { email } = JSON.parse(stored);
        const tokenRes = await axios.post(`${API}/auth/jwt_token`, { email });
        const serviceToken = tokenRes.data.token;

        const res = await axios.get(`${API}/warehouses/`, {
          headers: { Authorization: `Bearer ${serviceToken}` },
        });
        setWarehouses(res.data.warehouses || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load warehouses");
      } finally {
        setLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  const deleteWarehouse = async (id) => {
    if (!window.confirm("Delete this warehouse?")) return;
    try {
      const { email } = JSON.parse(localStorage.getItem("userData"));
      const tokenRes = await axios.post(`${API}/auth/jwt_token`, { email });
      const serviceToken = tokenRes.data.token;

      await axios.delete(`${API}/warehouses/${id}`, {
        headers: { Authorization: `Bearer ${serviceToken}` },
      });
      setWarehouses((prev) => prev.filter((w) => w._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const { email } = JSON.parse(localStorage.getItem("userData"));
      const tokenRes = await axios.post(`${API}/auth/jwt_token`, { email });
      const serviceToken = tokenRes.data.token;

      await axios.put(
        `${API}/warehouses/updateRegStatus`,
        { warehouseId: id, regStatus: newStatus },
        { headers: { Authorization: `Bearer ${serviceToken}` } }
      );
      setWarehouses((prev) =>
        prev.map((w) => (w._id === id ? { ...w, regStatus: newStatus } : w))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update");
    }
  };

  const filteredWarehouses = useMemo(() => {
    return warehouses
      .filter((w) =>
        search.trim()
          ? w.warehouseName?.toLowerCase().includes(search.trim().toLowerCase()) ||
            w.city?.toLowerCase().includes(search.trim().toLowerCase()) ||
            w.state?.toLowerCase().includes(search.trim().toLowerCase())
          : true
      )
      .filter((w) => (filterType === "all" ? true : w.warehouseType === filterType))
      .filter((w) => (filterStatus === "all" ? true : w.regStatus === filterStatus));
  }, [warehouses, search, filterType, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredWarehouses.length / PAGE_SIZE));
  const paginatedWarehouses = filteredWarehouses.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => setPage(1), [search, filterType, filterStatus]);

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
          <WarehouseIcon className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Warehouses</h2>
        </div>
        <div className="text-sm text-gray-500">
          Admin > Warehouses
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search name, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
        >
          <option value="all">All Types</option>
          <option value="cold storage">Cold Storage</option>
          <option value="dry storage">Dry Storage</option>
          <option value="general">General</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedWarehouses.length === 0 ? (
          <p className="col-span-full text-center text-gray-500 py-8">
            No warehouses found.
          </p>
        ) : (
          paginatedWarehouses.map((wh) => {
            const statusConfig = {
              Approved: { bg: "bg-green-100 text-green-700", icon: CheckCircle },
              Rejected: { bg: "bg-red-100 text-red-700", icon: AlertCircle },
              Pending: { bg: "bg-yellow-100 text-yellow-700", icon: AlertCircle },
            };
            const cfg = statusConfig[wh.regStatus] || statusConfig.Pending;
            const StatusIcon = cfg.icon;

            return (
              <div
                key={wh._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-200"
              >
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-gray-900">{wh.warehouseName}</h3>

                  <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Building className="h-4 w-4 text-[#0d6efd]" />
                      {wh.warehouseType}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4 text-[#0d6efd]" />
                      {wh.ownerName}
                    </span>
                  </div>

                  <p className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 text-[#0d6efd]" />
                    {wh.city}, {wh.state}
                  </p>

                  <p className="flex items-center gap-1 text-sm text-gray-600">
                    <Phone className="h-4 w-4 text-[#0d6efd]" />
                    {wh.ownerContact}
                  </p>

                  <a
                    href={`mailto:${wh.contactEmail}`}
                    className="flex items-center gap-1 text-sm text-[#0d6efd] hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {wh.contactEmail}
                  </a>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm font-medium text-gray-700">
                      Capacity: {wh.capacity}
                    </span>
                    <select
                      value={wh.regStatus}
                      onChange={(e) => updateStatus(wh._id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text} border-0`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t">
                  <button
                    onClick={() => navigate(`/admin/warehouse/${wh._id}`)}
                    className="bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg transition flex items-center gap-1 text-sm"
                  >
                    <Pencil className="h-4 w-4" />
                    View Details
                  </button>
                  <button
                    onClick={() => deleteWarehouse(wh._id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg transition flex items-center gap-1 text-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 hover:bg-gray-50 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 hover:bg-gray-50 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}