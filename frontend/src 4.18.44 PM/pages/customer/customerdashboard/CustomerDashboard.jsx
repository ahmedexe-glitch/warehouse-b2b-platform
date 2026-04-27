// frontend/src/pages/customer/customerdashboard/CustomerDashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Warehouse,
  MapPin,
  Package,
  DollarSign,
  Clock,
  ClipboardList,
  CheckCircle,
  Search,
  AlertCircle,
} from "lucide-react";

const API = "http://localhost:5001";

const CustomerDashboard = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [bookingId, setBookingId] = useState(null);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("Please log in first.");

        const res = await axios.get(`${API}/api/warehouse/match?status=Available`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const approved = (res.data.warehouses || []).filter(
          (w) => w.regStatus === "Approved" && w.status === "Available"
        );

        setWarehouses(approved);
      } catch (e) {
        console.error("Error fetching warehouses:", e);
        setError(e.response?.data?.message || "Error fetching warehouses");
      }
    };

    fetchWarehouses();
  }, []);

  const handleBook = async (warehouseId) => {
    const capacity = prompt("Enter capacity to book (sq ft):");
    if (!capacity || isNaN(capacity) || capacity <= 0) {
      return alert("Please enter a valid capacity.");
    }

    try {
      setMessage("");
      setBookingId(warehouseId);
      const token = localStorage.getItem("authToken");

      await axios.post(
        `${API}/b2bWharehouse/bookings`,
        { warehouseId, capacity: Number(capacity) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage("Booking request sent successfully!");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      console.error("Booking error:", err);
      setMessage(err.response?.data?.message || "Booking failed");
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Warehouse className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Customer Dashboard</h1>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Dashboard
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          {message}
        </div>
      )}

      {/* Warehouses Grid */}
      {warehouses.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
          <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-sm text-gray-500">
            Click <strong>"Approved Warehouses"</strong> in the sidebar to see all approved options.
          </p>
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
                <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  Available
                </span>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  {w.city}, {w.state}, {w.country}
                </p>
                <p className="flex items-center gap-2">
                  <Package className="h-3.5 w-3.5 text-gray-400" />
                  Type: {w.warehouseType}
                </p>
                <p className="flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-gray-400" />
                  ${w.pricePerMonth}/month
                </p>
                <p className="flex items-center gap-2 font-medium text-gray-800">
                  <Package className="h-3.5 w-3.5 text-[#0d6efd]" />
                  {w.availableCapacity} sq ft available
                </p>
              </div>

              <button
                onClick={() => handleBook(w._id)}
                disabled={bookingId === w._id}
                className="mt-4 w-full bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white py-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                {bookingId === w._id ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Booking...
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" />
                    Book Now
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Quick Action Buttons - Solid Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        {/* Blue Button */}
        <a
          href="/customer/bookings"
          className="bg-[#0d6efd] hover:bg-blue-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
        >
          <ClipboardList className="h-5 w-5" />
          My Bookings
        </a>

        {/* Green Button */}
        <a
          href="/customer/all-warehouses-customer"
          className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
        >
          <CheckCircle className="h-5 w-5" />
          Approved Warehouses
        </a>

        {/* Red Button */}
        <a
          href="/customer/search-warehouses"
          className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-bold transition shadow-md"
        >
          <Search className="h-5 w-5" />
          Search Warehouses
        </a>
      </div>
    </div>
  );
};

export default CustomerDashboard;