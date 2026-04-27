// src/pages/customer/AllWarehouses/AllCustomerWarehouses.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Warehouse,
  MapPin,
  Loader2,
  Building2,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Box, Modal, Button, TextField, Typography } from "@mui/material";
import axios from "axios";

const API = "http://localhost:5001/b2bWharehouse";
const PAGE_SIZE = 12;

export default function AllCustomerWarehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [bookingDetails, setBookingDetails] = useState({ capacity: "" });

  // Fetch all approved warehouses
  useEffect(() => {
    (async () => {
      try {
        setError("");
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error("Please log in to continue.");

        const res = await axios.get(`${API}/warehouses/match`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWarehouses(res.data.warehouses?.filter(w => w.regStatus === "Approved") || []);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load warehouses");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Booking handlers
  const handleBookNow = (warehouse) => {
    setSelectedWarehouse(warehouse);
    setBookingDetails({ capacity: "" });
    setOpenModal(true);
  };

  const handleBookingSubmit = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error("Authentication required.");

      await axios.post(
        `${API}/bookings`,
        {
          warehouseId: selectedWarehouse._id,
          capacity: Number(bookingDetails.capacity),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Booking confirmed!");
      setOpenModal(false);
    } catch (e) {
      alert(`Booking failed: ${e.response?.data?.message || e.message}`);
    }
  };

  const totalPages = Math.max(1, Math.ceil(warehouses.length / PAGE_SIZE));
  const paginated = warehouses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
          <Warehouse className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Approved Warehouses</h1>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Browse
        </div>
      </div>

      {/* Warehouse Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginated.length === 0 ? (
          <p className="col-span-full text-center text-gray-500 py-8">
            No approved warehouses available.
          </p>
        ) : (
          paginated.map((w) => {
            const perUnit = w.pricePerMonth && w.capacity
              ? Math.round(w.pricePerMonth / w.capacity)
              : null;
            const isBestValue = perUnit && warehouses.length > 1
              ? perUnit === Math.min(
                  ...warehouses
                    .filter(x => x.pricePerMonth && x.capacity)
                    .map(x => Math.round(x.pricePerMonth / x.capacity))
                )
              : false;

            return (
              <div
                key={w._id}
                className={`bg-white rounded-xl shadow-sm border-2 p-5 hover:shadow-lg transition-all duration-200 ${
                  isBestValue ? "border-green-500" : "border-gray-200"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-900">{w.warehouseName}</h2>
                  {isBestValue && (
                    <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded-full">
                      <CheckCircle className="h-3 w-3" />
                      Best Value
                    </span>
                  )}
                </div>

                <p className="flex items-center gap-1.5 text-sm text-gray-600 mb-1">
                  <MapPin className="h-4 w-4 text-[#0d6efd]" />
                  {w.city}, {w.state}, {w.country}
                </p>

                <div className="space-y-1 text-sm">
                  <p className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-[#0d6efd]" />
                    <span className="font-medium">Capacity:</span> {w.capacity} sq ft
                  </p>
                  {w.pricePerMonth && (
                    <p className="flex items-center gap-1.5">
                      <DollarSign className="h-4 w-4 text-[#0d6efd]" />
                      <span className="font-medium">${w.pricePerMonth}</span> / month
                    </p>
                  )}
                  {perUnit && (
                    <p className={`text-xs font-bold px-2 py-1 rounded-full inline-block ${
                      isBestValue
                        ? "bg-green-100 text-green-700"
                        : "bg-blue-100 text-[#0d6efd]"
                    }`}>
                      ${perUnit} per sq ft
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleBookNow(w)}
                  className="mt-4 w-full bg-[#0d6efd] hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
                >
                  Book Now
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 hover:bg-gray-50 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 hover:bg-gray-50 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Booking Modal */}
      <Modal open={openModal} onClose={() => setOpenModal(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "white",
            p: 4,
            borderRadius: 2,
            width: { xs: "90%", sm: 400 },
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" gutterBottom className="font-bold text-gray-900">
            Book Warehouse
          </Typography>
          <Typography variant="body1" className="mb-4 text-gray-700">
            {selectedWarehouse?.warehouseName}
          </Typography>

          <TextField
            label="Capacity Required (sq ft)"
            type="number"
            fullWidth
            value={bookingDetails.capacity}
            onChange={(e) => setBookingDetails({ capacity: e.target.value })}
            inputProps={{ min: 1 }}
            sx={{ mb: 3 }}
          />

          <Button
            variant="contained"
            onClick={handleBookingSubmit}
            fullWidth
            sx={{
              bgcolor: "#0d6efd",
              "&:hover": { bgcolor: "#0b5ed7" },
              textTransform: "none",
              fontWeight: "bold",
              py: 1.5,
            }}
          >
            Confirm Booking
          </Button>
        </Box>
      </Modal>
    </div>
  );
}