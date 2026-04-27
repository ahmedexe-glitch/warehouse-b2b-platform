// frontend/src/customer/bookings/CustomerBookings.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Package, Clock, CheckCircle, XCircle, AlertCircle, DollarSign, Eye, Trash2 } from "lucide-react";

const API = "http://localhost:5001";

const CustomerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("Please log in first");

      const res = await axios.get(`${API}/b2bWharehouse/bookings/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBookings(res.data.bookings || []);
    } catch (e) {
      console.error("Error fetching bookings:", e);
      setError("Failed to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`${API}/b2bWharehouse/bookings/${bookingId}/cancel`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Booking cancelled successfully.");
      setTimeout(() => setMessage(""), 3000);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Error cancelling booking.");
    }
  };

  const handlePay = (bookingId) => {
    navigate(`/customer/payment/${bookingId}`);
  };

  const handleViewInventory = (warehouseId) => {
    navigate(`/customer/inventory?warehouseId=${warehouseId}`);
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const config = {
      Approved: { icon: CheckCircle, color: "bg-green-100 text-green-700", label: "Approved" },
      Pending: { icon: Clock, color: "bg-yellow-100 text-yellow-700", label: "Pending" },
      Rejected: { icon: XCircle, color: "bg-red-100 text-red-700", label: "Rejected" },
    }[status] || { icon: AlertCircle, color: "bg-gray-100 text-gray-700", label: status };

    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        <Icon className="h-3.5 w-3.5" />
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-center">
        <AlertCircle className="h-8 w-8 mx-auto mb-2" />
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">My Bookings</h2>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Bookings
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          {message}
        </div>
      )}

      {/* Bookings Table */}
      {bookings.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
          <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg text-gray-500">You have no bookings yet.</p>
          <button
            onClick={() => navigate("/customer/all-warehouses-customer")}
            className="mt-4 bg-[#0d6efd] hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition"
          >
            Browse Warehouses
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-[#0d6efd] text-white">
                <tr>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Warehouse</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Location</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Capacity</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.map((b) => {
                  const warehouse = b.warehouseId;
                  const location = warehouse
                    ? `${warehouse.city}, ${warehouse.state}, ${warehouse.country}`
                    : "N/A";

                  return (
                    <tr key={b._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {warehouse?.warehouseName || "N/A"}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{location}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {b.capacityBooked} sq ft
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {b.status === "Approved" && (
                            <>
                              <button
                                onClick={() => handlePay(b._id)}
                                className="inline-flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition"
                              >
                                <DollarSign className="h-3.5 w-3.5" />
                                Pay Now
                              </button>
                              <button
                                onClick={() => handleViewInventory(warehouse?._id)}
                                className="inline-flex items-center gap-1 bg-[#0d6efd] hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View Inventory
                              </button>
                            </>
                          )}
                          {b.status === "Pending" && (
                            <button
                              onClick={() => handleCancel(b._id)}
                              className="inline-flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-md text-xs font-medium transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}
                          {b.status === "Rejected" && (
                            <span className="text-red-600 text-xs font-medium italic">Rejected</span>
                          )}
                        </div>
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

export default CustomerBookings;