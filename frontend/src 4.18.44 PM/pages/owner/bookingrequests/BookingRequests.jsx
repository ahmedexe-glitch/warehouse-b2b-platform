// src/pages/owner/BookingRequests.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Package,
  User,
  Warehouse,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Trash2,
  Loader2,
  Inbox,
  Check,
  X,
} from "lucide-react";

const API = "http://localhost:5001/b2bWharehouse/bookings";

const BookingRequests = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("authToken");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API}/owner`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load booking requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (bookingId, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this booking?`)) return;

    try {
      await axios.put(
        `${API}/${bookingId}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Booking ${action}ed successfully`);
      fetchBookings();
    } catch (err) {
      alert("Action failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleRemove = async (bookingId) => {
    if (!window.confirm("Remove this booking permanently? This cannot be undone.")) return;

    try {
      await axios.delete(`${API}/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Booking removed successfully");
      fetchBookings();
    } catch (err) {
      alert("Failed to remove: " + (err.response?.data?.message || err.message));
    }
  };

  useEffect(() => {
    if (token) fetchBookings();
    else setError("Authentication required.");
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case "Approved":
        return { icon: CheckCircle, color: "text-green-700", bg: "bg-green-100" };
      case "Pending":
        return { icon: Clock, color: "text-yellow-700", bg: "bg-yellow-100" };
      case "Rejected":
        return { icon: XCircle, color: "text-red-700", bg: "bg-red-100" };
      default:
        return { icon: AlertCircle, color: "text-gray-700", bg: "bg-gray-100" };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <Loader2 className="h-10 w-10 animate-spin text-[#0d6efd]" />
        <p className="ml-3 text-lg font-medium text-gray-700">Loading bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-md mx-auto mt-10">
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
          <Package className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Booking Requests</h1>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Bookings
        </div>
      </div>

      {/* Table */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Inbox className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-xl font-medium text-gray-600">No booking requests yet.</p>
          <p className="text-sm text-gray-500 mt-1">New requests will appear here when customers book your warehouse.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Warehouse
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Capacity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remove
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.map((b) => {
                  const status = getStatusConfig(b.status);
                  const StatusIcon = status.icon;

                  return (
                    <tr key={b._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <User className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {b.customerId
                                ? `${b.customerId.firstName || ""} ${b.customerId.lastName || ""}`.trim() || "Unknown"
                                : "Unknown"}
                            </p>
                            <p className="text-xs text-gray-500">{b.customerId?.email || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Warehouse className="h-5 w-5 text-[#0d6efd]" />
                          <span className="text-sm text-gray-900">{b.warehouseId?.warehouseName || "—"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {b.capacityBooked} sq ft
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {b.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {b.status === "Pending" && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleAction(b._id, "approve")}
                              className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleAction(b._id, "reject")}
                              className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        )}
                        {b.status !== "Pending" && (
                          <span className="text-xs text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleRemove(b._id)}
                          className="text-red-600 hover:text-red-800 transition flex items-center gap-1 text-sm font-medium"
                          title="Remove booking"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingRequests;